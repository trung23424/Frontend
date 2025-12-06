import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Menu() {
  const navigate = useNavigate(); // Dùng để điều hướng trang khi click vào món ăn
  // STATE

  const [foods, setFoods] = useState([]); // foods: lưu toàn bộ danh sách món ăn (fetch từ PHP API)
  const [filter, setFilter] = useState("All");// filter: dùng để lưu loại món đang được chọn (All / Burger / Pizza / ...)
  const [currentPage, setCurrentPage] = useState(1); // currentPage: quản lý trang hiện tại
  const [loading, setLoading] = useState(true); // loading state
  const [error, setError] = useState(null); // error state
  const itemsPerPage = 8; // Số món mỗi trang
 // FETCH DỮ LIỆU TỪ BACKEND (PHP API)
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch("http://localhost/api/foods.php")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setFoods(data);
        } else {
          setFoods([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching foods:", err);
        setError("Không thể tải danh sách món ăn. Vui lòng thử lại sau.");
        setLoading(false);
      });
  }, []);
   // XỬ LÝ LỌC MÓN ĂN THEO LOẠI
  const filteredFoods =
    filter === "All" ? foods : foods.filter((f) => f.type === filter);
  
  // Tính toán phân trang
  const totalPages = Math.ceil(filteredFoods.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const displayedFoods = filteredFoods.slice(startIndex, endIndex);
  
  // Danh sách các loại món để hiển thị nút filter
  const categories = ["All", "Burger", "Pizza", "Pasta", "Fries"];
  
  // Reset về trang 1 khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);
  
  // Hàm xử lý chuyển trang
  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Scroll lên đầu trang khi chuyển trang
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  //JSX RETURN: GIAO DIỆN MENU
  return (
    <div className="bg-white text-black min-h-screen font-sans">
      {/* Header */}
      <header className="text-center py-10">
        <h1 className="text-4xl font-[Dancing Script] text-[#222831] mb-6">
          Our Menu
        </h1>
        <div className="flex justify-center gap-3 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2 rounded-full border border-gray-300 text-gray-700 transition-all ${
                filter === cat
                  ? "bg-yellow-400 text-white font-semibold"
                  : "hover:bg-yellow-400 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Menu grid */}
      {/* PHẦN DANH SÁCH MÓN ĂN */}
      <main className="px-6 md:px-20 pb-20">
        {/* Loading State */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
            <p className="mt-4 text-gray-600">Đang tải menu...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-20">
            <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg inline-block">
              <p className="font-semibold">Lỗi</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && displayedFoods.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-600 text-lg">
              {filter === "All" 
                ? "Chưa có món ăn nào trong menu." 
                : `Không có món ăn nào thuộc loại "${filter}".`}
            </p>
          </div>
        )}

        {/* Menu Items Grid */}
        {!loading && !error && displayedFoods.length > 0 && (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {displayedFoods.map((food) => (
            <div
              key={food.id}
              onClick={() => navigate(`/food/${food.id}`)} // Điều hướng đến trang chi tiết món ăn
className="bg-gray-100 rounded-2xl overflow-hidden shadow hover:shadow-xl transition-all duration-300 cursor-pointer"// Thêm con trỏ chuột khi hover
            >
                {/* Hình ảnh món ăn */}
              <div className="bg-[#f8f8f8] flex justify-center items-center pt-6 pb-4 rounded-t-2xl">
                <img
                    src={`/images/${food.image}`}
                    alt={food.name}
                    className="w-[150px] h-[150px] object-contain rounded-full drop-shadow-md transition-transform duration-300 hover:scale-105"
                />
              </div>
                {/* Thông tin + nút giỏ hàng */}
              <div className="bg-[#222831] text-white p-5 flex flex-col justify-between min-h-[180px]">
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    {food.name}
                  </h3>
                  <p className="text-gray-300 text-sm mb-4">
                    {food.description}
                  </p>
                </div>
                
                 {/* Giá + nút mua */}
                <div className="flex justify-between items-center">
                  <span className="text-yellow-400 font-bold text-lg">
                    ${food.price}
                  </span>
                  <button className="bg-yellow-400 text-black px-4 py-2 rounded-full hover:bg-yellow-300 transition">
                    🛒
                  </button>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}

        {/* Phân trang - Chỉ hiển thị khi có nhiều hơn 8 món */}
        {!loading && !error && filteredFoods.length > itemsPerPage && (
          <div className="text-center mt-10">
            <div className="flex justify-center items-center gap-2 flex-wrap">
              {/* Nút Previous */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-full font-semibold transition ${
                  currentPage === 1
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-yellow-400 text-black hover:bg-yellow-500"
                }`}
              >
                Previous
              </button>

              {/* Hiển thị số trang */}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                // Chỉ hiển thị một số trang nhất định xung quanh trang hiện tại
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-4 py-2 rounded-full font-semibold transition ${
currentPage === page
                          ? "bg-yellow-400 text-black"
                          : "bg-gray-200 text-gray-700 hover:bg-yellow-400 hover:text-black"
                      }`}
                    >
                      {page}
                    </button>
                  );
                } else if (page === currentPage - 2 || page === currentPage + 2) {
                  return <span key={page} className="px-2">...</span>;
                }
                return null;
              })}

              {/* Nút Next */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-full font-semibold transition ${
                  currentPage === totalPages
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-yellow-400 text-black hover:bg-yellow-500"
                }`}
              >
                Next
              </button>
            </div>
            
            {/* Hiển thị thông tin trang */}
            <p className="text-gray-600 mt-4 text-sm">
              Trang {currentPage} / {totalPages} ({filteredFoods.length} món)
            </p>
          </div>
        )}
      </main>
    </div>
  );
}