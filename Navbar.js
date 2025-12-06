// ========================= //
// 📌 IMPORT CÁC THƯ VIỆN
// ========================= //
import React, { useState, useEffect } from "react";
import { FaUser, FaShoppingCart, FaSearch } from "react-icons/fa"; // Bộ icon
import { Link, useNavigate } from "react-router-dom"; // Điều hướng giữa các trang mà không reload
import { useCart, isUserLoggedIn } from "../context/CartContext"; // Import CartContext

// ========================= //
// 📌 COMPONENT NAVBAR
// ========================= //
export default function Navbar() {
  const navigate = useNavigate();

  // ========================= //
  // 📌 STATE ĐIỀU KHIỂN MENU
  // ========================= //

  // isOpen → trạng thái mở menu mobile hay chưa
  const [isOpen, setIsOpen] = useState(false);

  // active → mục menu nào đang được chọn (dùng để tô màu vàng)
  const [active, setActive] = useState("Home");

  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);

  // Lấy thông tin giỏ hàng
  const { getTotalItems, setIsCartOpen, setIsSearchOpen, cartItems } = useCart();

  // Lấy thông tin user/admin từ localStorage khi component được mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    const storedAdmin = localStorage.getItem("admin");
    const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");

    // Check admin (admin cũng có user state để truy cập user pages)
    if (storedAdmin && isAdminLoggedIn === "true") {
      try {
        setAdmin(JSON.parse(storedAdmin));
        // Admin cũng lưu user state để có thể truy cập user pages
        if (storedUser && isLoggedIn === "true") {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error("Error parsing admin data:", error);
        setAdmin(null);
      }
    } 
    // Check user (chỉ user, không phải admin)
    else if (storedUser && isLoggedIn === "true") {
      try {
        setUser(JSON.parse(storedUser));
        setAdmin(null); // Clear admin nếu chỉ có user
      } catch (error) {
        console.error("Error parsing user data:", error);
        setUser(null);
      }
    }
  }, []);


  // Hàm đổi trạng thái menu mobile
  // const toggleMenu = () => setIsOpen(!isOpen);

  // ========================= //
  // 📌 DANH SÁCH MENU (Tên + Đường dẫn)
  // ========================= //
  const menuItems = [
    { name: "Home", path: "/" },
    { name: "Menu", path: "/menu" },
    { name: "About", path: "/about" },
    { name: "Book Table", path: "/booking" },
    { name: "Contact", path: "/contact" },
  ];

  // ========================= //
  // 📌 JSX TRẢ VỀ GIAO DIỆN NAVBAR
  // ========================= //
  return (
    <nav className="bg-gradient-to-r from-[#0c0c0c] to-[#2c2c2c] text-white shadow-md fixed top-0 left-0 w-full z-50">
      
      {/* ========================= */}
      {/* 📌 KHỐI CHÍNH NAVBAR */}
      {/* ========================= */}
      <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
        
        {/* ========================= */}
        {/* 📌 CỘT 1: LOGO (BÊN TRÁI) */}
        {/* ========================= */}
        <div className="w-1/3 flex justify-start">
          <Link
            to="/"
            className="text-3xl font-[Dancing Script] text-white tracking-wider cursor-pointer"
            onClick={() => setActive("Home")} // Khi bấm logo → chuyển active về Home
          >
            Feane
          </Link>
        </div>

        {/* ========================= */}
        {/* 📌 CỘT 2: MENU (Ở GIỮA) */}
        {/* ========================= */}
        <div className="w-1/3 flex justify-center">
          <ul className="hidden md:flex gap-6 text-xs uppercase font-semibold whitespace-nowrap">
            
            {/* Lặp qua từng mục menu */}
            {menuItems.map((item) => (
              <li key={item.name} className="flex-shrink-0">
                <Link
                  to={item.path}               // Điều hướng tới trang tương ứng
                  onClick={() => setActive(item.name)} // Cập nhật mục đang active
                  className={`transition-colors ${
                    active === item.name
                      ? "text-yellow-400 border-b-2 border-yellow-400 pb-1" // Nếu mục đang được chọn
                      : "text-white hover:text-yellow-400"                  // Nếu mục bình thường
                  }`}
                >
                  {item.name}
                </Link>
              </li>
            ))}

          </ul>
        </div>

        {/* ========================= */}
        {/* 📌 CỘT 3: ICON + NÚT ORDER (BÊN PHẢI) */}
        {/* ========================= */}
        <div className="w-1/3 flex justify-end items-center gap-6">
          <FaUser
            className="cursor-pointer text-lg hover:text-yellow-400 transition"
            onClick={() => {
              // Kiểm tra trực tiếp từ localStorage để đảm bảo chính xác
              const storedAdmin = localStorage.getItem("admin");
              const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");
              const storedUser = localStorage.getItem("user");
              const isLoggedIn = localStorage.getItem("isLoggedIn");

              // Ưu tiên admin trước
              if (storedAdmin && isAdminLoggedIn === "true") {
                // Admin → Dashboard
                navigate("/admin/dashboard");
              } else if (storedUser && isLoggedIn === "true") {
                // User → Profile
                navigate("/profile");
              } else {
                // Chưa đăng nhập → Login
                navigate("/login");
              }
            }}
          />



          <div className="relative">
            <FaShoppingCart 
              className="cursor-pointer text-lg hover:text-yellow-400 transition" 
              onClick={() => setIsCartOpen(true)}
            />
            {getTotalItems() > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {getTotalItems() > 99 ? "99+" : getTotalItems()}
              </span>
            )}
          </div>
          <FaSearch 
            className="cursor-pointer text-lg hover:text-yellow-400 transition" 
            onClick={() => setIsSearchOpen(true)}
          />

          {/* Nút Smart Order Online */}
          <button 
            onClick={() => {
              // Logic thông minh:
              // 1. Nếu chưa đăng nhập → yêu cầu đăng nhập
              if (!isUserLoggedIn()) {
                if (window.confirm("Bạn cần đăng nhập để đặt món. Bạn có muốn đăng nhập ngay?")) {
                  navigate("/login");
                }
                return;
              }
              
              // 2. Nếu có sản phẩm trong giỏ → mở Cart sidebar
              if (cartItems.length > 0) {
                setIsCartOpen(true);
              } else {
                // 3. Nếu giỏ trống → điều hướng đến Menu
                navigate("/menu");
              }
            }}
            className={`relative px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
              cartItems.length > 0
                ? "bg-yellow-400 text-black hover:bg-yellow-300 shadow-lg shadow-yellow-400/50 animate-pulse"
                : "bg-yellow-400 text-black hover:bg-yellow-300 hover:shadow-lg"
            }`}
          >
            Order Online
            {/* Badge hiển thị số lượng sản phẩm */}
            {cartItems.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center animate-bounce">
                {cartItems.length > 99 ? "99+" : cartItems.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ========================= */}
      {/* 📌 MENU DÀNH CHO MOBILE (hiện khi bấm ☰) */}
      {/* ========================= */}
      {isOpen && (
        <div className="md:hidden bg-[#111] text-center py-4 space-y-3 border-t border-gray-700">

          {menuItems.map((item) => (
            <div key={item.name}>
              <Link
                to={item.path}
                className={`block py-1 ${
                  active === item.name ? "text-yellow-400" : "text-white"
                }`}
                onClick={() => {
                  setActive(item.name); // Gán active
                  setIsOpen(false);     // Tự đóng menu mobile
                }}
              >
                {item.name}
              </Link>
            </div>
          ))}

          {/* 3 icon nằm ngang trong mobile */}
          <div className="flex justify-center gap-5 py-2">
            <FaUser 
              className="cursor-pointer"
              onClick={() => {
                // Kiểm tra trực tiếp từ localStorage
                const storedAdmin = localStorage.getItem("admin");
                const isAdminLoggedIn = localStorage.getItem("isAdminLoggedIn");
                const storedUser = localStorage.getItem("user");
                const isLoggedIn = localStorage.getItem("isLoggedIn");

                if (storedAdmin && isAdminLoggedIn === "true") {
                  navigate("/admin/dashboard");
                } else if (storedUser && isLoggedIn === "true") {
                  navigate("/profile");
                } else {
                  navigate("/login");
                }
              }}
            />
            <div className="relative">
              <FaShoppingCart onClick={() => setIsCartOpen(true)} />
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {getTotalItems() > 99 ? "99+" : getTotalItems()}
                </span>
              )}
            </div>
            <FaSearch onClick={() => setIsSearchOpen(true)} />
          </div>

          {/* Nút Smart Order Online cho mobile */}
          <button 
            onClick={() => {
              // Logic thông minh:
              // 1. Nếu chưa đăng nhập → yêu cầu đăng nhập
              if (!isUserLoggedIn()) {
                if (window.confirm("Bạn cần đăng nhập để đặt món. Bạn có muốn đăng nhập ngay?")) {
                  navigate("/login");
                }
                return;
              }
              
              // 2. Nếu có sản phẩm trong giỏ → mở Cart sidebar
              if (cartItems.length > 0) {
                setIsCartOpen(true);
              } else {
                // 3. Nếu giỏ trống → điều hướng đến Menu
                navigate("/menu");
              }
            }}
            className={`relative bg-yellow-400 text-black px-5 py-2 rounded-full hover:bg-yellow-300 transition font-semibold ${
              cartItems.length > 0 ? "shadow-lg shadow-yellow-400/50" : ""
            }`}
          >
            Order Online
            {/* Badge hiển thị số lượng sản phẩm */}
            {cartItems.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {cartItems.length > 99 ? "99+" : cartItems.length}
              </span>
            )}
          </button>
        </div>
      )}
    </nav>
  );
}