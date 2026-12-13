class PcmProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.chunkFrames = 2048;
    this.buffer = new Int16Array(this.chunkFrames * 2);
    this.writeIndex = 0;
    this.peak = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || input.length === 0) {
      return true;
    }

    const left = input[0];
    const right = input.length > 1 ? input[1] : input[0];
    if (!left) {
      return true;
    }

    const len = left.length;
    for (let i = 0; i < len; i += 1) {
      let l = left[i];
      let r = right ? right[i] : l;

      if (l > 1) l = 1;
      else if (l < -1) l = -1;

      if (r > 1) r = 1;
      else if (r < -1) r = -1;

      const absMax = Math.max(Math.abs(l), Math.abs(r));
      if (absMax > this.peak) this.peak = absMax;

      const offset = this.writeIndex * 2;
      this.buffer[offset] = l < 0 ? Math.round(l * 32768) : Math.round(l * 32767);
      this.buffer[offset + 1] = r < 0 ? Math.round(r * 32768) : Math.round(r * 32767);
      this.writeIndex += 1;

      if (this.writeIndex >= this.chunkFrames) {
        const out = this.buffer;
        const level = this.peak;
        this.port.postMessage({ pcm: out.buffer, level }, [out.buffer]);
        this.buffer = new Int16Array(this.chunkFrames * 2);
        this.writeIndex = 0;
        this.peak = 0;
      }
    }

    return true;
  }
}

registerProcessor('pcm-processor', PcmProcessor);
