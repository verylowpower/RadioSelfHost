using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;

namespace RadioHostTools
{
    internal static class Program
    {
        private const int CLSCTX_ALL = 23;
        private const int AUDCLNT_SHAREMODE_SHARED = 0;
        private const int AUDCLNT_STREAMFLAGS_LOOPBACK = 0x00020000;
        private const uint AUDCLNT_BUFFERFLAGS_SILENT = 0x2;
        private const int AUDCLNT_E_DEVICE_INVALIDATED = unchecked((int)0x88890004);

        private static readonly Guid CLSID_MMDeviceEnumerator = new Guid("BCDE0395-E52F-467C-8E3D-C4579291692E");
        private static readonly Guid IID_IAudioClient = new Guid("1CB9AD4C-DBFA-4C32-B178-C2F568A703B2");
        private static readonly Guid IID_IAudioCaptureClient = new Guid("C8ADBD64-E71E-48A0-A4DE-185C395CD317");
        private static readonly Guid KSDATAFORMAT_SUBTYPE_PCM = new Guid("00000001-0000-0010-8000-00AA00389B71");
        private static readonly Guid KSDATAFORMAT_SUBTYPE_IEEE_FLOAT = new Guid("00000003-0000-0010-8000-00AA00389B71");

        [DllImport("winmm.dll")]
        private static extern uint timeBeginPeriod(uint uPeriod);

        [DllImport("winmm.dll")]
        private static extern uint timeEndPeriod(uint uPeriod);

        private static volatile bool _running = true;

        private static int Main(string[] args)
        {
            int targetRate = 48000;
            for (int i = 0; i < args.Length - 1; i++)
            {
                int parsed;
                if (args[i] == "--rate" && int.TryParse(args[i + 1], out parsed) && parsed >= 8000 && parsed <= 192000)
                {
                    targetRate = parsed;
                }
            }

            Console.CancelKeyPress += (s, e) =>
            {
                e.Cancel = true;
                _running = false;
            };

            Stream stdout = Console.OpenStandardOutput();
            timeBeginPeriod(1);

            try
            {
                while (_running)
                {
                    try
                    {
                        RunCaptureSession(targetRate, stdout);
                    }
                    catch (COMException ex)
                    {
                        if (ex.ErrorCode == AUDCLNT_E_DEVICE_INVALIDATED)
                        {
                            Console.Error.WriteLine("{\"event\":\"reconnecting\",\"reason\":\"device_invalidated\"}");
                            Thread.Sleep(300);
                        }
                        else
                        {
                            string safeCom = (ex.Message ?? "com_error").Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", " ").Replace("\n", " ");
                            Console.Error.WriteLine("{\"event\":\"error\",\"message\":\"" + safeCom + "\"}");
                            Thread.Sleep(500);
                        }
                    }
                    catch (Exception ex)
                    {
                        string safeMsg = (ex.Message ?? "unknown").Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", " ").Replace("\n", " ");
                        Console.Error.WriteLine("{\"event\":\"error\",\"message\":\"" + safeMsg + "\"}");
                        Thread.Sleep(500);
                    }
                }
            }
            finally
            {
                timeEndPeriod(1);
            }

            return 0;
        }

        private static void RunCaptureSession(int targetRate, Stream stdout)
        {
            Type enumeratorType = Type.GetTypeFromCLSID(CLSID_MMDeviceEnumerator);
            var enumerator = (IMMDeviceEnumerator)Activator.CreateInstance(enumeratorType);
            IMMDevice device = null;
            IAudioClient audioClient = null;
            IAudioCaptureClient captureClient = null;
            IntPtr mixFormatPtr = IntPtr.Zero;

            try
            {
                // eRender = 0, eConsole = 0
                Marshal.ThrowExceptionForHR(enumerator.GetDefaultAudioEndpoint(0, 0, out device));
                Guid iidAudioClient = IID_IAudioClient;
                object clientObj;
                Marshal.ThrowExceptionForHR(device.Activate(ref iidAudioClient, CLSCTX_ALL, IntPtr.Zero, out clientObj));
                audioClient = (IAudioClient)clientObj;

                Marshal.ThrowExceptionForHR(audioClient.GetMixFormat(out mixFormatPtr));
                WaveFormatInfo fmt = ParseWaveFormat(mixFormatPtr);

                long bufferDuration = 2000000; // 200ms in 100ns units
                Guid sessionGuid = Guid.Empty;
                Marshal.ThrowExceptionForHR(audioClient.Initialize(
                    AUDCLNT_SHAREMODE_SHARED,
                    AUDCLNT_STREAMFLAGS_LOOPBACK,
                    bufferDuration,
                    0,
                    mixFormatPtr,
                    ref sessionGuid
                ));

                Guid iidCapture = IID_IAudioCaptureClient;
                object captureObj;
                Marshal.ThrowExceptionForHR(audioClient.GetService(ref iidCapture, out captureObj));
                captureClient = (IAudioCaptureClient)captureObj;

                Marshal.ThrowExceptionForHR(audioClient.Start());

                Console.Error.WriteLine(
                    "{\"event\":\"ready\",\"inputRate\":" + fmt.SampleRate +
                    ",\"channels\":" + fmt.Channels +
                    ",\"bits\":" + fmt.BitsPerSample +
                    ",\"isFloat\":" + (fmt.IsFloat ? "true" : "false") +
                    ",\"outputRate\":" + targetRate + "}"
                );

                double step = (double)fmt.SampleRate / targetRate;
                double srcPos = 0.0;
                float[] prevFrame = new float[2];
                bool hasPrev = false;

                byte[] outBuf = new byte[16384];
                int outBytes = 0;
                byte[] rawScratch = new byte[16384];
                float[] stereoScratch = new float[8192];

                while (_running)
                {
                    uint packetFrames;
                    int hr = captureClient.GetNextPacketSize(out packetFrames);
                    if (hr == AUDCLNT_E_DEVICE_INVALIDATED)
                    {
                        Marshal.ThrowExceptionForHR(hr);
                    }
                    Marshal.ThrowExceptionForHR(hr);

                    if (packetFrames == 0)
                    {
                        Thread.Sleep(4);
                        continue;
                    }

                    while (packetFrames > 0 && _running)
                    {
                        IntPtr dataPtr;
                        uint numFrames;
                        uint flags;
                        ulong devPos;
                        ulong qpcPos;

                        hr = captureClient.GetBuffer(out dataPtr, out numFrames, out flags, out devPos, out qpcPos);
                        Marshal.ThrowExceptionForHR(hr);

                        try
                        {
                            if (numFrames > 0)
                            {
                                bool isSilent = (flags & AUDCLNT_BUFFERFLAGS_SILENT) != 0;
                                DecodeToStereoFloat(dataPtr, (int)numFrames, fmt, isSilent, ref rawScratch, ref stereoScratch);
                                float[] stereo = stereoScratch;

                                if (fmt.SampleRate == targetRate)
                                {
                                    for (int i = 0; i < (int)numFrames; i++)
                                    {
                                        float l = stereo[i * 2];
                                        float r = stereo[i * 2 + 1];
                                        WriteInt16Stereo(ref outBuf, ref outBytes, l, r, stdout);
                                    }
                                }
                                else
                                {
                                    // Linear resampling from fmt.SampleRate -> targetRate
                                    int n = (int)numFrames;
                                    if (!hasPrev)
                                    {
                                        prevFrame[0] = stereo[0];
                                        prevFrame[1] = stereo[1];
                                        hasPrev = true;
                                    }

                                    while (srcPos < n)
                                    {
                                        int idx0 = (int)Math.Floor(srcPos);
                                        double frac = srcPos - idx0;
                                        float l0, r0, l1, r1;

                                        if (idx0 <= 0)
                                        {
                                            l0 = prevFrame[0];
                                            r0 = prevFrame[1];
                                            l1 = stereo[0];
                                            r1 = stereo[1];
                                        }
                                        else
                                        {
                                            int p0 = (idx0 - 1) * 2;
                                            int p1 = idx0 * 2;
                                            l0 = stereo[p0];
                                            r0 = stereo[p0 + 1];
                                            l1 = stereo[p1];
                                            r1 = stereo[p1 + 1];
                                        }

                                        float l = (float)(l0 + (l1 - l0) * frac);
                                        float r = (float)(r0 + (r1 - r0) * frac);
                                        WriteInt16Stereo(ref outBuf, ref outBytes, l, r, stdout);
                                        srcPos += step;
                                    }

                                    srcPos -= n;
                                    prevFrame[0] = stereo[(n - 1) * 2];
                                    prevFrame[1] = stereo[(n - 1) * 2 + 1];
                                }
                            }
                        }
                        finally
                        {
                            captureClient.ReleaseBuffer(numFrames);
                        }

                        if (outBytes > 0)
                        {
                            stdout.Write(outBuf, 0, outBytes);
                            stdout.Flush();
                            outBytes = 0;
                        }

                        Marshal.ThrowExceptionForHR(captureClient.GetNextPacketSize(out packetFrames));
                    }
                }
            }
            finally
            {
                if (audioClient != null)
                {
                    try { audioClient.Stop(); } catch { }
                    Marshal.ReleaseComObject(audioClient);
                }
                if (captureClient != null) Marshal.ReleaseComObject(captureClient);
                if (device != null) Marshal.ReleaseComObject(device);
                if (enumerator != null) Marshal.ReleaseComObject(enumerator);
                if (mixFormatPtr != IntPtr.Zero) Marshal.FreeCoTaskMem(mixFormatPtr);
            }
        }

        private static void WriteInt16Stereo(ref byte[] outBuf, ref int outBytes, float l, float r, Stream stdout)
        {
            if (outBytes + 4 > outBuf.Length)
            {
                stdout.Write(outBuf, 0, outBytes);
                stdout.Flush();
                outBytes = 0;
            }

            if (l > 1f) l = 1f; else if (l < -1f) l = -1f;
            if (r > 1f) r = 1f; else if (r < -1f) r = -1f;

            short sl = (short)(l < 0f ? Math.Round(l * 32768f) : Math.Round(l * 32767f));
            short sr = (short)(r < 0f ? Math.Round(r * 32768f) : Math.Round(r * 32767f));

            outBuf[outBytes++] = (byte)(sl & 0xFF);
            outBuf[outBytes++] = (byte)((sl >> 8) & 0xFF);
            outBuf[outBytes++] = (byte)(sr & 0xFF);
            outBuf[outBytes++] = (byte)((sr >> 8) & 0xFF);
        }

        private static void DecodeToStereoFloat(
            IntPtr dataPtr,
            int frames,
            WaveFormatInfo fmt,
            bool isSilent,
            ref byte[] raw,
            ref float[] stereo
        )
        {
            int neededStereo = frames * 2;
            if (stereo.Length < neededStereo)
            {
                stereo = new float[neededStereo];
            }

            if (isSilent)
            {
                Array.Clear(stereo, 0, neededStereo);
                return;
            }

            int ch = fmt.Channels;
            int blockAlign = fmt.BlockAlign;
            int bytesTotal = frames * blockAlign;
            if (raw.Length < bytesTotal)
            {
                raw = new byte[bytesTotal];
            }
            Marshal.Copy(dataPtr, raw, 0, bytesTotal);

            for (int f = 0; f < frames; f++)
            {
                int frameOffset = f * blockAlign;
                float left = 0f;
                float right = 0f;

                if (ch == 1)
                {
                    left = ReadSampleFloat(raw, frameOffset, fmt);
                    right = left;
                }
                else
                {
                    int bps = fmt.BitsPerSample / 8;
                    left = ReadSampleFloat(raw, frameOffset, fmt);
                    right = ReadSampleFloat(raw, frameOffset + bps, fmt);
                }

                stereo[f * 2] = left;
                stereo[f * 2 + 1] = right;
            }
        }

        private static float ReadSampleFloat(byte[] raw, int offset, WaveFormatInfo fmt)
        {
            if (fmt.IsFloat && fmt.BitsPerSample == 32)
            {
                return BitConverter.ToSingle(raw, offset);
            }
            if (!fmt.IsFloat && fmt.BitsPerSample == 16)
            {
                short v = BitConverter.ToInt16(raw, offset);
                return v / 32768f;
            }
            if (!fmt.IsFloat && fmt.BitsPerSample == 24)
            {
                int v = raw[offset] | (raw[offset + 1] << 8) | (raw[offset + 2] << 16);
                if ((v & 0x800000) != 0) v |= unchecked((int)0xFF000000);
                return v / 8388608f;
            }
            if (!fmt.IsFloat && fmt.BitsPerSample == 32)
            {
                int v = BitConverter.ToInt32(raw, offset);
                return v / 2147483648f;
            }
            return 0f;
        }

        private static WaveFormatInfo ParseWaveFormat(IntPtr ptr)
        {
            ushort formatTag = (ushort)Marshal.ReadInt16(ptr, 0);
            ushort channels = (ushort)Marshal.ReadInt16(ptr, 2);
            int sampleRate = Marshal.ReadInt32(ptr, 4);
            ushort blockAlign = (ushort)Marshal.ReadInt16(ptr, 12);
            ushort bitsPerSample = (ushort)Marshal.ReadInt16(ptr, 14);

            bool isFloat = (formatTag == 3); // WAVE_FORMAT_IEEE_FLOAT
            if (formatTag == 0xFFFE) // WAVE_FORMAT_EXTENSIBLE
            {
                byte[] guidBytes = new byte[16];
                Marshal.Copy(IntPtr.Add(ptr, 24), guidBytes, 0, 16);
                Guid subFormat = new Guid(guidBytes);
                if (subFormat == KSDATAFORMAT_SUBTYPE_IEEE_FLOAT) isFloat = true;
                else if (subFormat == KSDATAFORMAT_SUBTYPE_PCM) isFloat = false;
            }

            return new WaveFormatInfo
            {
                Channels = channels,
                SampleRate = sampleRate,
                BlockAlign = blockAlign,
                BitsPerSample = bitsPerSample,
                IsFloat = isFloat,
            };
        }

        private struct WaveFormatInfo
        {
            public int Channels;
            public int SampleRate;
            public int BlockAlign;
            public int BitsPerSample;
            public bool IsFloat;
        }

        [ComImport]
        [Guid("A95664D2-9614-4F35-A746-DE8DB63617E6")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IMMDeviceEnumerator
        {
            [PreserveSig]
            int EnumAudioEndpoints(int dataFlow, int dwStateMask, out IntPtr ppDevices);
            [PreserveSig]
            int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppEndpoint);
            [PreserveSig]
            int GetDevice([MarshalAs(UnmanagedType.LPWStr)] string pwstrId, out IMMDevice ppDevice);
            [PreserveSig]
            int RegisterEndpointNotificationCallback(IntPtr pClient);
            [PreserveSig]
            int UnregisterEndpointNotificationCallback(IntPtr pClient);
        }

        [ComImport]
        [Guid("D666063F-1587-4E43-81F1-B948E807363F")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IMMDevice
        {
            [PreserveSig]
            int Activate(ref Guid iid, int dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);
        }

        [ComImport]
        [Guid("1CB9AD4C-DBFA-4C32-B178-C2F568A703B2")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IAudioClient
        {
            [PreserveSig]
            int Initialize(int ShareMode, int StreamFlags, long hnsBufferDuration, long hnsPeriodicity, IntPtr pFormat, ref Guid AudioSessionGuid);
            [PreserveSig]
            int GetBufferSize(out uint pNumBufferFrames);
            [PreserveSig]
            int GetStreamLatency(out long phnsLatency);
            [PreserveSig]
            int GetCurrentPadding(out uint pNumPaddingFrames);
            [PreserveSig]
            int IsFormatSupported(int ShareMode, IntPtr pFormat, out IntPtr ppClosestMatch);
            [PreserveSig]
            int GetMixFormat(out IntPtr ppDeviceFormat);
            [PreserveSig]
            int GetDevicePeriod(out long phnsDefaultDevicePeriod, out long phnsMinimumDevicePeriod);
            [PreserveSig]
            int Start();
            [PreserveSig]
            int Stop();
            [PreserveSig]
            int Reset();
            [PreserveSig]
            int SetEventHandle(IntPtr eventHandle);
            [PreserveSig]
            int GetService(ref Guid riid, [MarshalAs(UnmanagedType.IUnknown)] out object ppv);
        }

        [ComImport]
        [Guid("C8ADBD64-E71E-48A0-A4DE-185C395CD317")]
        [InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
        private interface IAudioCaptureClient
        {
            [PreserveSig]
            int GetBuffer(out IntPtr ppData, out uint pNumFramesToRead, out uint pdwFlags, out ulong pu64DevicePosition, out ulong pu64QPCPosition);
            [PreserveSig]
            int ReleaseBuffer(uint NumFramesRead);
            [PreserveSig]
            int GetNextPacketSize(out uint pNumFramesInNextPacket);
        }
    }
}
