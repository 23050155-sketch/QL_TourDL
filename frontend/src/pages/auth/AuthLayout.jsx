import "./AuthLayout.css";

const travelImage = "/images/tours/67-son-la-moc-chau.webp";

function AuthLayout({ children, mode = "register" }) {
  const isRegister = mode === "register";

  return (
    <div className={`vt-auth-shell vt-auth-${mode}`}>
      <div className="vt-auth-layout">

        <aside
          className="vt-auth-visual"
          style={
            travelImage
              ? { backgroundImage: `url("${travelImage}")` }
              : undefined
          }
        >
          <div className="vt-auth-overlay" />

          <div className="vt-auth-brand">
            <svg
              width="27"
              height="27"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M17 21v-8l5-3V8l-5 1V3a2 2 0 0 0-4 0v6L2 6v3l11 4v8l2-1 2 1Z" />
            </svg>

            <span>VietTour</span>
          </div>

          <div className="vt-auth-visual-content">

            <div className="vt-auth-tag">
              KHÁM PHÁ VIỆT NAM
            </div>

            <h1>
              {isRegister
                ? "Hành trình mới bắt đầu từ đây."
                : "Chào mừng bạn trở lại."}
            </h1>

            <p>
              Khám phá những điểm đến tuyệt vời,
              trải nghiệm văn hóa và lưu giữ những
              khoảnh khắc đáng nhớ cùng VietTour.
            </p>

            <div className="vt-auth-benefits">

              <div>
                <span className="vt-benefit-icon">✓</span>
                Khám phá những điểm đến hấp dẫn
              </div>

              <div>
                <span className="vt-benefit-icon">✓</span>
                Đặt tour nhanh chóng, tiện lợi
              </div>

              <div>
                <span className="vt-benefit-icon">✓</span>
                Bảo mật thông tin tài khoản
              </div>

            </div>
          </div>

          <div className="vt-auth-visual-footer">
            VIETTOUR · KHÁM PHÁ THEO CÁCH CỦA BẠN
          </div>
        </aside>

        <section className="vt-auth-panel">
          <div className="vt-auth-welcome">
            {isRegister
              ? "BẮT ĐẦU HÀNH TRÌNH"
              : "CHÀO MỪNG TRỞ LẠI"}
          </div>

          {children}
        </section>

      </div>
    </div>
  );
}

export default AuthLayout;