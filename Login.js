import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    fetch("http://localhost/api/login.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((res) => res.json())
      .then((data) => {
        setMessage(data.message);

        if (data.success) {
          const user = data.user;
          const role = user.role || 'user';

          if (role === 'admin') {
            // Admin đăng nhập - Redirect về trang chủ (admin có thể thao tác như user)
            // Lưu dưới cả 2 format để tương thích với code cũ
            localStorage.setItem("admin", JSON.stringify(data.admin || user));
            localStorage.setItem("isAdminLoggedIn", "true");
            // Lưu cả user để có thể truy cập user pages
            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("isLoggedIn", "true");

            setTimeout(() => {
              navigate("/"); // Admin cũng redirect về trang chủ
            }, 700);
          } else {
            // User đăng nhập
            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("isLoggedIn", "true");
            // Xóa admin session cũ nếu có
            localStorage.removeItem("admin");
            localStorage.removeItem("isAdminLoggedIn");

            setTimeout(() => {
              navigate("/");
            }, 700);
          }
        }
      })
      .catch(() => setMessage("❌ Lỗi server!"));
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] flex justify-center items-center px-6">
      <div className="bg-[#111827] p-10 rounded-2xl shadow-xl max-w-md w-full border border-yellow-600/20">

        <h1 className="text-3xl font-bold text-yellow-400 text-center mb-6">
          Đăng nhập
        </h1>

        <form className="space-y-6" onSubmit={handleSubmit}>
          
          <div>
            <label className="text-yellow-300 mb-2 block">Email</label>
            <input
              type="email"
              className="w-full p-3 rounded-lg bg-[#1f2937] text-white border border-gray-600 focus:ring-2 focus:ring-yellow-400"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-yellow-300 mb-2 block">Mật khẩu</label>
            <input
              type="password"
              className="w-full p-3 rounded-lg bg-[#1f2937] text-white border border-gray-600 focus:ring-2 focus:ring-yellow-400"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            className="w-full py-3 bg-yellow-400 text-black rounded-lg font-bold text-lg hover:bg-yellow-300 transition"
          >
            Đăng nhập
          </button>

          {message && (
            <p className="text-center text-red-400 font-semibold">{message}</p>
          )}

          <p className="text-gray-400 text-center mt-4">
            Bạn chưa có tài khoản?{" "}
            <span
              className="text-yellow-400 cursor-pointer"
              onClick={() => navigate("/register")}
            >
              Đăng ký ngay
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
