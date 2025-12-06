import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaIdCard, FaSignOutAlt, FaEdit, FaShoppingCart, FaComment, FaCalendarAlt } from "react-icons/fa";

export default function Profile() {
  const navigate = useNavigate();
  
  // Lưu user vào state để tránh re-render liên tục
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  
  const [stats, setStats] = useState({
    orders: 0,
    bookings: 0,
    comments: 0,
    joinDate: null,
    recent_activities: []
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Kiểm tra đăng nhập và redirect - CHỈ CHẠY 1 LẦN
  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, []); // Empty dependency array - chỉ chạy 1 lần khi mount

  // Fetch user stats - CHỈ CHẠY KHI user.id thay đổi
  useEffect(() => {
    if (user && user.id) {
      setLoadingStats(true);
      fetch(`http://localhost/api/user_stats.php?user_id=${user.id}&email=${encodeURIComponent(user.email)}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
          }
          return res.json();
        })
        .then((data) => {
          if (data.success && data.stats) {
            setStats({
              orders: data.stats.orders || 0,
              bookings: data.stats.bookings || 0,
              comments: data.stats.comments || 0,
              joinDate: null, // Có thể thêm sau nếu có trong database
              recent_activities: data.stats.recent_activities || []
            });
          }
          setLoadingStats(false);
        })
        .catch((err) => {
          console.error("Error loading user stats:", err);
          setLoadingStats(false);
        });
    } else {
      setLoadingStats(false);
    }
  }, [user?.id]); // CHỈ phụ thuộc vào user.id, không phải toàn bộ user object

  // Nếu chưa đăng nhập → return null (navigate đã được xử lý trong useEffect)
  if (!user) {
    return null;
  }
  // Format ngày tham gia (nếu có)
  const formatDate = (dateString) => {
    if (!dateString) return "Chưa có thông tin";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    } catch (e) {
      return "Chưa có thông tin";
    }
  };

  // Format datetime cho hoạt động
  const formatDateTime = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (e) {
      return "";
    }
  };

  // Xử lý đăng xuất
  const handleLogout = () => {
    if (window.confirm("Bạn có chắc chắn muốn đăng xuất?")) {
      // Xóa tất cả thông tin đăng nhập (user và admin nếu có)
      localStorage.removeItem("user");
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("admin");
      localStorage.removeItem("isAdminLoggedIn");
      localStorage.removeItem("cart");
      navigate("/login");
    }
  };

  // Lấy avatar mặc định nếu không có
  const getAvatarUrl = () => {
    if (user.avatar) {
      return `/images/${user.avatar}`;
    }
    // Avatar mặc định với chữ cái đầu
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=fbbf24&color=000&size=200&bold=true`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#0c1220] to-[#090d17] text-white pt-20 pb-12 px-4">
      
      {/* Container chính */}
      <div className="max-w-6xl mx-auto">
        
        {/* Header với gradient và decoration */}
        <div className="relative mb-16 animate-fadeIn">
          {/* Background decoration */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl"></div>
          </div>
          
          {/* Content */}
          <div className="relative text-center">
            {/* Icon decoration */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-xl animate-pulse"></div>
                <div className="relative w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-2xl shadow-yellow-500/50">
                  <FaUser className="text-white" size={32} />
                </div>
              </div>
            </div>

            {/* Main title với gradient và animation */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-yellow-400 mb-6 relative">
              <span className="relative z-10">
                Hồ sơ của bạn
              </span>
              {/* Glow effect */}
              <span className="absolute inset-0 text-yellow-400 opacity-30 blur-xl">
                Hồ sơ của bạn
              </span>
            </h1>

            {/* Subtitle với line decoration */}
            <div className="flex items-center justify-center gap-6">
              <div className="h-px w-20 bg-gradient-to-r from-transparent via-yellow-500/40 to-yellow-500/60"></div>
              <p className="text-gray-300 text-base md:text-lg font-normal">
                Quản lý thông tin tài khoản của bạn
              </p>
              <div className="h-px w-20 bg-gradient-to-l from-transparent via-yellow-500/40 to-yellow-500/60"></div>
            </div>
          </div>
        </div>

        {/* Grid layout: Profile Card + Stats Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* ========================= */}
          {/* PROFILE CARD (Bên trái - 1 cột) */}
          {/* ========================= */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-yellow-500/20 shadow-2xl hover:shadow-yellow-500/20 transition-all duration-300 animate-slideUp">
              
              {/* Avatar Section */}
              <div className="flex flex-col items-center mb-6">
                <div className="relative group">
                  {/* Avatar với border gradient */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
                  <img
                    src={getAvatarUrl()}
                    alt={user.username}
                    className="relative w-40 h-40 rounded-full border-4 border-yellow-400/50 object-cover shadow-2xl transform group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Badge edit */}
                  <div className="absolute bottom-0 right-0 bg-yellow-400 text-black p-3 rounded-full shadow-lg hover:bg-yellow-300 transition cursor-pointer">
                    <FaEdit size={16} />
                  </div>
                </div>

                {/* Tên người dùng */}
                <h2 className="text-3xl font-bold mt-6 mb-2 text-yellow-400">
                  {user.username}
                </h2>
                
                {/* Badge Member */}
                <span className="inline-block bg-yellow-400/20 text-yellow-300 px-4 py-1 rounded-full text-sm font-semibold border border-yellow-400/30">
                  ✨ Thành viên
                </span>
              </div>

              {/* Divider */}
              <div className="w-full h-px bg-gradient-to-r from-transparent via-yellow-500/30 to-transparent my-6"></div>

              {/* Thông tin chi tiết */}
              <div className="space-y-4">
                {/* ID */}
                <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition">
                  <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center">
                    <FaIdCard className="text-yellow-400" size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-400 text-sm">ID người dùng</p>
                    <p className="text-white font-semibold">#{user.id}</p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition">
                  <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center">
                    <FaEnvelope className="text-yellow-400" size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-400 text-sm">Email</p>
                    <p className="text-white font-semibold break-all">{user.email}</p>
                  </div>
                </div>

                {/* Ngày tham gia */}
                <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition">
                  <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center">
                    <FaCalendarAlt className="text-yellow-400" size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-400 text-sm">Tham gia từ</p>
                    <p className="text-white font-semibold">{formatDate(stats.joinDate)}</p>
                  </div>
                </div>
              </div>

              {/* Nút đăng xuất */}
              <button
                onClick={handleLogout}
                className="w-full mt-8 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-4 rounded-xl text-lg font-bold shadow-lg hover:shadow-red-500/50 transition-all duration-300 flex items-center justify-center gap-3 group"
              >
                <FaSignOutAlt className="group-hover:translate-x-1 transition-transform" />
                Đăng xuất
              </button>
            </div>
          </div>

          {/* ========================= */}
          {/* STATS CARDS (Bên phải - 3 cột) */}
          {/* ========================= */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card: Đơn hàng */}
            <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/20 shadow-xl hover:shadow-yellow-500/20 hover:scale-105 transition-all duration-300 animate-slideUp">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-full bg-yellow-400/20 flex items-center justify-center">
                  <FaShoppingCart className="text-yellow-400" size={24} />
                </div>
                <span className="text-4xl font-extrabold text-yellow-400">{stats.orders}</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Đơn hàng</h3>
              <p className="text-gray-400 text-sm">Tổng số đơn hàng đã đặt</p>
              <button 
                onClick={() => navigate("/my-orders")}
                className="mt-4 text-yellow-400 hover:text-yellow-300 text-sm font-semibold flex items-center gap-2 group"
              >
                Xem đơn hàng <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>

            {/* Card: Đặt bàn */}
            <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-xl rounded-2xl p-6 border border-green-500/20 shadow-xl hover:shadow-green-500/20 hover:scale-105 transition-all duration-300 animate-slideUp">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-full bg-green-400/20 flex items-center justify-center">
                  <FaCalendarAlt className="text-green-400" size={24} />
                </div>
                <span className="text-4xl font-extrabold text-green-400">{stats.bookings}</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Đặt bàn</h3>
              <p className="text-gray-400 text-sm">Tổng số lần đã đặt bàn</p>
              <div className="mt-4 flex gap-2">
                <button 
                  onClick={() => navigate("/booking")}
                  className="text-green-400 hover:text-green-300 text-sm font-semibold flex items-center gap-2 group"
                >
                  Đặt bàn ngay <span className="group-hover:translate-x-1 transition-transform">→</span>
                </button>
                <button 
                  onClick={() => navigate("/my-bookings")}
                  className="text-green-400 hover:text-green-300 text-sm font-semibold flex items-center gap-2 group"
                >
                  Xem đơn đặt <span className="group-hover:translate-x-1 transition-transform">→</span>
                </button>
              </div>
            </div>

            {/* Card: Bình luận */}
            <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/20 shadow-xl hover:shadow-blue-500/20 hover:scale-105 transition-all duration-300 animate-slideUp">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-full bg-blue-400/20 flex items-center justify-center">
                  <FaComment className="text-blue-400" size={24} />
                </div>
                <span className="text-4xl font-extrabold text-blue-400">{stats.comments}</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Bình luận</h3>
              <p className="text-gray-400 text-sm">Số bình luận đã đăng</p>
            </div>

            {/* Card: Hoạt động gần đây */}
            <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20 shadow-xl hover:shadow-purple-500/20 hover:scale-105 transition-all duration-300 animate-slideUp md:col-span-3">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-purple-400/20 flex items-center justify-center">
                  <FaUser className="text-purple-400" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Hoạt động gần đây</h3>
                  <p className="text-gray-400 text-sm">Lịch sử hoạt động của bạn</p>
                </div>
              </div>
              <div className="space-y-3 mt-4">
                {loadingStats ? (
                  <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-center">
                    <p className="text-gray-400">Đang tải...</p>
                  </div>
                ) : stats.recent_activities.length === 0 ? (
                  <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-center">
                    <p className="text-gray-400">Chưa có hoạt động nào</p>
                  </div>
                ) : (
                  stats.recent_activities.map((activity, index) => (
                    <div
                      key={`${activity.type}-${activity.id}-${index}`}
                      className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-purple-500/30 transition cursor-pointer group"
                      onClick={() => {
                        if (activity.type === "comment" && activity.food_id) {
                          navigate(`/food/${activity.food_id}`);
                        } else if (activity.type === "booking") {
                          navigate("/my-bookings");
                        } else if (activity.type === "order") {
                          navigate(`/my-orders?order_id=${activity.id}`);
                        }
                      }}
                    >
                      <div className="flex items-start gap-4">
                        {activity.type === "comment" && activity.food_image && (
                          <img
                            src={`/images/${activity.food_image}`}
                            alt={activity.title}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                        )}
                        {activity.type === "booking" && (
                          <div className="w-16 h-16 rounded-lg bg-yellow-400/20 flex items-center justify-center">
                            <FaCalendarAlt className="text-yellow-400" size={24} />
                          </div>
                        )}
                        {activity.type === "order" && (
                          <div className="w-16 h-16 rounded-lg bg-yellow-400/20 flex items-center justify-center">
                            <FaShoppingCart className="text-yellow-400" size={24} />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-white group-hover:text-purple-400 transition">
                              {activity.title}
                            </h4>
                            {(activity.type === "booking" || activity.type === "order") && (
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                activity.status === "CONFIRMED" || activity.status === "DELIVERED"
                                  ? "bg-green-500/20 text-green-400" 
                                  : activity.status === "REJECTED" || activity.status === "CANCELLED"
                                  ? "bg-red-500/20 text-red-400"
                                  : "bg-yellow-500/20 text-yellow-400"
                              }`}>
                                {activity.status === "PENDING" ? "Đang chờ" :
                                 activity.status === "CONFIRMED" ? "Đã xác nhận" :
                                 activity.status === "DELIVERED" ? "Đã giao" :
                                 activity.status === "CANCELLED" ? "Đã hủy" :
                                 activity.status || "PENDING"}
                              </span>
                            )}
                          </div>
                          <p className="text-gray-400 text-sm mb-2">{activity.description}</p>
                          <p className="text-gray-500 text-xs">
                            {formatDateTime(activity.created_at)}
                          </p>
                        </div>
                        <span className="text-gray-500 group-hover:text-purple-400 transition">→</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-yellow-500/20 shadow-2xl animate-fadeIn">
          <h3 className="text-2xl font-bold text-yellow-400 mb-6 flex items-center gap-3">
            <span>⚡</span> Thao tác nhanh
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate("/menu")}
              className="bg-yellow-400/10 hover:bg-yellow-400/20 border border-yellow-400/30 rounded-xl p-4 text-left transition-all hover:scale-105 group"
            >
              <div className="flex items-center gap-3 mb-2">
                <FaShoppingCart className="text-yellow-400" size={20} />
                <span className="font-semibold text-yellow-400">Đặt món</span>
              </div>
              <p className="text-gray-400 text-sm">Xem menu và đặt món ngay</p>
            </button>

            <button
              onClick={() => navigate("/booking")}
              className="bg-yellow-400/10 hover:bg-yellow-400/20 border border-yellow-400/30 rounded-xl p-4 text-left transition-all hover:scale-105 group"
            >
              <div className="flex items-center gap-3 mb-2">
                <FaCalendarAlt className="text-yellow-400" size={20} />
                <span className="font-semibold text-yellow-400">Đặt bàn</span>
              </div>
              <p className="text-gray-400 text-sm">Đặt bàn tại nhà hàng</p>
            </button>

            <button
              onClick={() => navigate("/")}
              className="bg-yellow-400/10 hover:bg-yellow-400/20 border border-yellow-400/30 rounded-xl p-4 text-left transition-all hover:scale-105 group"
            >
              <div className="flex items-center gap-3 mb-2">
                <FaUser className="text-yellow-400" size={20} />
                <span className="font-semibold text-yellow-400">Về trang chủ</span>
              </div>
              <p className="text-gray-400 text-sm">Quay lại trang chủ</p>
            </button>
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.8s ease-out;
        }

        .animate-gradient {
          animation: gradient 3s ease infinite;
        }
      `}</style>
    </div>
  );
}
