<p align="center">
  <img src="docs/readme/banner.svg" alt="Tern: API client cho máy tính" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Windows-5ea1ff?style=flat-square&logo=windows&logoColor=white" alt="Windows">
  <img src="https://img.shields.io/badge/Linux-ffbd5e?style=flat-square&logo=linux&logoColor=black" alt="Linux">
  <img src="https://img.shields.io/badge/REST%20%C2%B7%20GraphQL%20%C2%B7%20gRPC%20%C2%B7%20WebSocket-bd5eff?style=flat-square" alt="REST, GraphQL, gRPC, WebSocket">
  <img src="https://img.shields.io/badge/offline-kh%C3%B4ng%20c%E1%BA%A7n%20t%C3%A0i%20kho%E1%BA%A3n-5eff6c?style=flat-square" alt="Offline, không cần tài khoản">
</p>

<p align="center">
  <a href="#cách-tổ-chức">Cách tổ chức</a> ·
  <a href="#chức-năng">Chức năng</a> ·
  <a href="#flow-nối-request-thành-chuỗi">Flow</a> ·
  <a href="#kiểm-tra-response-theo-openapi">Kiểm tra theo OpenAPI</a>
</p>

Tern dùng để thử và kiểm tra API trong lúc phát triển backend: REST, GraphQL, gRPC và WebSocket trong cùng một giao diện. Không cần tài khoản, không đăng nhập, hoạt động hoàn toàn offline. Dữ liệu và khóa API không rời khỏi máy.

https://github.com/user-attachments/assets/2641ae39-d1ae-4b42-b605-166cbe57a060

## Cách tổ chức

| | |
|---|---|
| **Application** | Một dự án, tương ứng một thư mục trên đĩa. Một Application chứa nhiều Collection. Tên Application không được trùng nhau. |
| **Collection** | Một nhóm request liên quan với nhau, ví dụ một service gRPC hay một nhóm endpoint. Collection có thể lồng nhau. |
| **Request** | Một lời gọi cụ thể: một endpoint REST hoặc một method gRPC. |
| **Flow** | Một chuỗi request của một Application nối với nhau trên canvas ([xem bên dưới](#flow-nối-request-thành-chuỗi)). |

Mọi Application nằm trong **một vị trí chung**, đặt ở Preferences, mục General. Mặc định là `%APPDATA%\tern` trên Windows. Khi tạo hoặc import Application bạn không phải chọn nơi lưu.

Application và Collection là thư mục chứa file văn bản (`.yml`). Vì vậy bạn có thể đưa chúng vào Git cùng mã nguồn, review và merge như code.

## Chức năng

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>🌐 Giao thức</h4>
      <ul>
        <li>HTTP/REST, GraphQL, gRPC, WebSocket.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4>✍️ Soạn request</h4>
      <ul>
        <li>Params, headers, body (JSON, XML, form, multipart, file, ...), cookie. Cookie do server đặt được lưu và tự gửi kèm ở các request sau.</li>
        <li>Nhiều kiểu xác thực (Basic, Bearer, API key, OAuth2, ...), đặt ở cấp Application hoặc Collection và kế thừa (<code>inherit</code>) xuống request.</li>
        <li>Environment dùng chung toàn app hoặc riêng từng Application. Biến bí mật không bị ghi ra file.</li>
        <li>Sinh code mẫu (snippet) cho request.</li>
        <li>Proxy, chứng chỉ client, bỏ qua kiểm tra SSL khi cần.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🔀 Flow</h4>
      <ul>
        <li>Nối request thành chuỗi trên canvas, rẽ nhánh theo status hoặc theo nội dung response.</li>
        <li>Chờ một job xong, kiểm tra từng bước, xem bảng tổng kết.</li>
        <li>Chạy lại với từng dòng của file CSV/JSON, so sánh hai lần chạy.</li>
      </ul>
    </td>
    <td valign="top">
      <h4>🛡️ Kiểm tra theo OpenAPI</h4>
      <ul>
        <li>Response của request tạo từ OpenAPI được so với schema trong spec.</li>
        <li>Sai kiểu, thiếu trường bắt buộc, sai định dạng được báo ngay dưới response.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🧪 Script và test</h4>
      <ul>
        <li>Script trước/sau request và test bằng JavaScript, chạy trong sandbox (QuickJS an toàn mặc định, hoặc chế độ developer).</li>
        <li>Assertion không cần viết code cho các kiểm tra thông thường.</li>
      </ul>
    </td>
    <td valign="top">
      <h4>📄 Tạo từ OpenAPI và Proto</h4>
      <ul>
        <li>Tạo Application gồm nhiều Collection. Mỗi Collection lấy từ OpenAPI spec hoặc file <code>.proto</code>, bằng URL hoặc file.</li>
        <li>Đồng bộ từng Collection với OpenAPI spec theo chu kỳ (30 giây đến 30 phút). Bật Auto Reload thì endpoint được thêm, sửa, xóa tự áp dụng.</li>
        <li><b>Reload application:</b> đồng bộ lại tất cả Collection của một Application chỉ với một lần bấm.</li>
        <li>Xem spec trong trình duyệt bằng Swagger UI.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <h4>🗂️ Quản lý</h4>
      <ul>
        <li>Application có màu riêng (16 màu hoặc màu tùy ý), dùng cho cả Collection bên trong.</li>
        <li><b>Import</b> Application từ một thư mục hoặc một file <code>.zip</code>. <b>Export</b> cả Application thành một file <code>.zip</code>. Import trùng tên thì chọn giữ cái cũ, dùng cái mới hoặc đổi tên.</li>
        <li>Trang tổng quan của Application: số Collection, số request, Flow, và bảng Collection.</li>
        <li>Sidebar dạng cây theo tên máy, tab request, thanh menu có Preferences, Developer Tools và Cookies. Import và export Environment.</li>
        <li>Giao diện sáng và tối theo bảng màu Cyberdream, đổi giữa hai chế độ bằng hiệu ứng chuyển mượt.</li>
      </ul>
    </td>
  </tr>
</table>

## Flow: nối request thành chuỗi

Mở Flow từ menu của Application. Mỗi request là một node trên canvas. Ví dụ một flow đăng nhập, tạo job, chờ job xong rồi lấy báo cáo:

```mermaid
flowchart LR
  login["POST /login"] -- 200 --> create["POST /jobs"]
  create -- 201 --> job["GET /jobs/{id}<br/><i>chờ đến khi state = done</i>"]
  job -- "If state = done" --> report["GET /report"]
  job -- "If state = failed" --> alert["POST /alerts"]
  login -- 401 --> retry["POST /login (tài khoản khác)"]
```

### Dựng flow

- Kéo request từ danh sách bên trái vào canvas, rồi kéo dây từ một **status** của node (200, 201, 422, ...) sang request chạy tiếp theo. Status trả về quyết định đường đi. **Other** là lối ra cho mọi status không được liệt kê.
- Các status khai báo trong spec có sẵn trên node. Bạn tự thêm status khác bằng cách bấm chọn hoặc gõ mã. Mỗi dải có màu riêng: 2xx xanh, 3xx vàng, 4xx và 5xx đỏ.
- Mỗi node có bảng chi tiết để sửa param, header và body của request cho riêng flow đó.
- **Chia sẻ giá trị:** lấy một trường của response (ví dụ `data.user.username`) làm biến, dùng ở các request sau bằng `{{tên}}`. Nút `{ }` cạnh mỗi ô nhập, hoặc gõ `{{`, gợi ý các biến của những request đứng trước. Tên biến không được trùng nhau trong một flow.
- Nút **Arrange** xếp các request thành cột theo thứ tự chạy.
- Flow lưu trong file `flows.json` ngay trong thư mục của Application.

### Điều kiện trên response

Rẽ nhánh, check và chờ đều dùng chung một kiểu điều kiện: **một trường**, **một phép so** và **một giá trị**.

| Phần | Gồm |
|---|---|
| Trường | `status`, hoặc một trường của body chọn từ spec (`data.state`, `items[].id`, ...). Bấm *Type a field…* để gõ đường dẫn, ví dụ `res.body.data.state`. |
| Phép so | *equals* (bằng), *differs from* (khác), *contains* (chứa). |
| Giá trị | Chữ hoặc số. Có thể dùng `{{biến}}` của những request trước. |

Một nhánh, một lần chờ có thể có nhiều điều kiện. Khi đó mọi điều kiện phải cùng đúng.

### Rẽ nhánh theo response

Bấm **Add branch** trong bảng chi tiết của node. Mỗi nhánh thành một lối ra **If …** trên node, nối dây như với status. Khi response về, nhánh đầu tiên có điều kiện đúng *và đã được nối dây* sẽ được đi. Không nhánh nào khớp thì flow đi theo status như thường.

### Chờ đến khi xong

Với API chạy job bất đồng bộ, thêm điều kiện ở mục **Wait until**: request được gửi lại sau mỗi khoảng thời gian (mặc định 2 giây), tối đa một số lần (mặc định 10), cho đến khi response thỏa mọi điều kiện. Nếu hết số lần mà điều kiện vẫn chưa đúng, flow dừng ở đó và báo lỗi. Mục này có cho request HTTP và GraphQL.

### Check

Mục **Checks** là những điều response phải thỏa trong flow, ví dụ `status equals 200` hay `data.items contains abc`. Check không đúng thì node bị đánh dấu lỗi, nhưng flow vẫn đi tiếp. Check thuộc về flow, không ghi vào file của request. Sau khi chạy, mỗi check hiện ✓ hoặc ✗ kèm giá trị thực nhận được.

### Chạy, báo cáo và lịch sử

- **Run** chạy từ request đầu tiên. **Run from here** chạy từ một request với các giá trị của lần chạy trước. **Only this** chỉ chạy đúng request đó.
- Node chuyển xanh khi thành công, đỏ khi lỗi. Dây đã đi qua được tô màu, kèm tên status hoặc nhánh.
- **Report**: bảng tổng kết từng request đã chạy, gồm lối ra, thời gian, số check đúng và lỗi nếu có. Bấm một dòng để mở request đó.
- Năm lần chạy gần nhất được giữ lại (trong lúc app còn mở) để xem lại. Chọn **Compare with…** để đặt hai lần chạy cạnh nhau: từng request đổi status ra sao, chạy nhanh chậm thế nào, và những trường nào trong body đã thay đổi (`token: "a" → "b"`).

### Chạy theo dữ liệu

Bấm **Run with data** và chọn một file:

- **CSV**: dòng đầu là tên cột.
- **JSON**: một danh sách object.

Flow chạy lần lượt một lần cho mỗi dòng. Các cột của dòng thành biến `{{tên cột}}` trong lần chạy đó. Kết quả hiện thành bảng theo từng dòng; bấm một dòng để xem lần chạy đó trên canvas.

```csv
username,password,expected
ann,secret1,200
bob,wrong,401
```

## Kiểm tra response theo OpenAPI

Với request thuộc một Collection tạo từ OpenAPI spec, mỗi lần gửi Tern sẽ:

1. Tìm operation trong spec theo method và đường dẫn, có tính base path của `servers` (hoặc `basePath` với Swagger 2).
2. Lấy schema JSON của status trả về: đúng mã (`200`), theo dải (`2XX`), rồi đến `default`.
3. So body với schema đó và liệt kê từng chỗ lệch ngay trên response:

```
⚠ The response does not match the spec of GET /users/{id}:
  /id     must be integer
  /email  must match format "email"
  /name   is missing (required by the spec)
```

Hỗ trợ OpenAPI 3 và Swagger 2, kể cả `$ref`, `nullable` và các `format` thông dụng. Khi spec không mô tả schema cho response đó, hoặc body không phải JSON, Tern không báo gì. Phần kiểm tra chỉ để thông báo: response vẫn hiện đầy đủ như bình thường.
