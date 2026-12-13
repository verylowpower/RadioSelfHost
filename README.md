# 📻 Personal Internet Radio (`RadioHost`)

Hệ thống phát thanh Internet cá nhân chạy trực tiếp trên máy tính Windows của bạn, thiết kế cho **1 Host** điều khiển và **1 người nghe từ xa** mở trực tiếp bằng trình duyệt web (trên điện thoại iOS/Android hoặc máy tính, không cần cài app).

---

## ✨ Tính năng chính (Core)

1. **Host Studio (`http://localhost:3000/studio`) — Trộn âm trực tiếp trên trình duyệt**
   - **Kho nhạc & Music Deck**: Đọc nhạc trực tiếp từ thư mục `f:\RadioHost\music\` (`.mp3`, `.wav`, `.flac`, `.ogg`, `.m4a`, `.aac`, `.opus`, `.webm`) hoặc kéo thả file để upload. Hỗ trợ Play/Pause, Next/Prev, tua bài, Ngẫu nhiên, Lặp bài, và bật/tắt **Monitor** để nghe trên loa máy mình.
   - **Phát toàn bộ âm thanh máy tính / Spotify / Apple Music**:
     - Nút **Thu âm thanh Windows (1 chạm)** dùng WASAPI Loopback thu trực tiếp âm thanh từ ứng dụng **Spotify**, **Apple Music**, YouTube... trên Windows (chạy được trên mọi trình duyệt kể cả Firefox, Chrome, Edge, không cần tick hộp thoại Share Audio hay cài driver ảo).
     - **Tự động đồng bộ tên bài & ca sĩ (Windows SMTC)**: tự động lấy tên bài, ca sĩ đang phát trên Spotify / Apple Music / trình duyệt để hiển thị cho người nghe và màn hình khóa điện thoại.
     - Vẫn hỗ trợ tùy chọn **Chia sẻ 1 Tab** trên Chrome/Edge nếu chỉ muốn thu riêng 1 tab trình duyệt.
   - **Host Micro & Talk-Over (Auto-Ducking)**:
     - Nút bật/tắt Mic (`Alt + M`) và nút **Giữ để nói** (Push-to-Talk, hoặc giữ phím `` ` ``).
     - **Auto-Duck**: Tự động hạ nhỏ nhạc nền/âm thanh máy tính một cách mượt mà khi bạn nói và tăng lại khi bạn ngừng nói.
     - Có bộ lọc high-pass + nén giọng (compressor) cho giọng nói rõ hơn.

2. **Luồng phát MP3 trực tiếp (`/stream`) + Trang người nghe (`/`)**
   - Âm thanh trộn từ Web Audio API (`AudioWorklet`) được gửi về server Node.js local và mã hóa bằng `ffmpeg` sang chuẩn **MP3 192kbps**.
   - Trang người nghe dùng thẻ `<audio>` thuần, hỗ trợ phát nền / khóa màn hình trên cả **iPhone Safari**, **Android Chrome** và máy tính, hiển thị tên bài hát đang phát, trạng thái khi Host đang nói (`🎙️ Host đang nói trực tiếp...`) và nút `↻ Live` để bắt kịp trực tiếp.

3. **Bảo mật Host**
   - Trang điều khiển `/studio`, API `/api/host/*` và WebSocket `/ws/host` **chỉ chấp nhận kết nối trực tiếp từ `localhost`** (chặn mọi request đi qua Tailscale IP, Tailscale Serve/Funnel hay proxy). Người nghe từ xa chỉ vào được trang nghe nhạc `/` và luồng `/stream`.
   - Tuỳ chọn đặt mã PIN cho người nghe bằng biến môi trường `LISTENER_PIN`.

---

## 🚀 Cách sử dụng

### Bước 1: Thêm nhạc (tuỳ chọn)
Copy các file nhạc (`.mp3`, `.wav`, `.flac`, `.m4a`...) vào thư mục:
```text
f:\RadioHost\music\
```
Hoặc kéo thả trực tiếp vào khung danh sách nhạc trong giao diện Host Studio.

### Bước 2: Chạy máy chủ Radio
Mở PowerShell tại `f:\RadioHost` và chạy:
```powershell
.\start-radio.ps1
```
Script sẽ tự khởi động server và mở trình duyệt (Chrome/Edge) tại **`http://localhost:3000/studio`**.

> **Nếu muốn đặt mã PIN cho người nghe** (ví dụ `1234`), chạy trong PowerShell trước khi mở server:
> ```powershell
> $env:LISTENER_PIN="1234"; .\start-radio.ps1
> ```

### Bước 3: Cấu hình & Mở link cho người nghe qua Tailscale
1. **Cài Tailscale trên máy tính Host** (nếu chưa có):
   ```powershell
   winget install --id Tailscale.Tailscale
   ```
   Sau đó mở Tailscale ở khay hệ thống và đăng nhập.

2. **Chọn 1 trong 2 cách cho người nghe kết nối:**
   - **Cách A — Riêng tư 1-1 qua mạng Tailscale (Khuyên dùng)**:
     - Người nghe cài app **Tailscale** trên điện thoại (iOS/Android) hoặc máy tính và đăng nhập.
     - Vào `https://login.tailscale.com/admin/machines` → chọn máy tính Host → bấm **Share...** và chia sẻ cho tài khoản của người nghe (hoặc đăng nhập cùng 1 tài khoản Tailscale trên cả 2 thiết bị).
     - Chạy `.\start-tailscale.ps1` (hoặc nhìn dòng **Người nghe qua Tailscale** lúc khởi động server) để lấy link `http://100.x.x.x:3000/` gửi cho người nghe.
     - Nếu muốn dùng HTTPS riêng tư (`https://<ten-may>.ts.net/`): bật **MagicDNS + HTTPS Certificates** trong Tailscale Admin rồi chạy `.\start-tailscale.ps1 -Serve`.
     - *(Nếu không vào được IP `100.x.x.x:3000` do Windows Firewall, mở PowerShell Admin chạy: `New-NetFirewallRule -DisplayName "RadioHost 3000" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow`).*
   - **Cách B — Người nghe mở thẳng link web công khai (không cần cài app Tailscale)**:
     - Bật **Funnel** trong Tailscale Admin (Access Controls) và đặt mã PIN bảo vệ:
       ```powershell
       $env:LISTENER_PIN="1234"; .\start-radio.ps1
       ```
     - Chạy `.\start-tailscale.ps1 -Funnel` để lấy link `https://<ten-may>.ts.net/` gửi cho người nghe.

*(Nếu cả hai chỉ nghe chung mạng Wi-Fi ở nhà, không cần Tailscale — người nghe chỉ cần mở `http://<IP-LAN-máy-bạn>:3000/`).*

### Bước 4: Lên sóng (ON AIR)
1. Trong Host Studio (`http://localhost:3000/studio`), nhấn **BẮT ĐẦU PHÁT SÓNG**.
2. Chọn phát nhạc từ playlist hoặc bấm **Thu âm thanh Windows (1 chạm)** để phát trực tiếp nhạc từ Spotify / Apple Music / trình duyệt lên sóng.
3. Nhấn **Bật / Tắt Mic** hoặc giữ **Giữ để nói** để giao lưu cùng nhạc nền.
4. Người nghe ở trang web chỉ cần nhấn **Nghe Radio**.
