import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Plane,
  CalendarCheck,
  CreditCard,
  CircleHelp,
  ShieldCheck,
  CalendarX,
  ArrowRight,
} from "lucide-react";

const sections = [
  {
    id: "about",
    title: "Giới thiệu VietTour",
    icon: Plane,
    paragraphs: [
      "VietTour là hệ thống quản lý tour du lịch nội địa thuộc đồ án HTTT16.",
      "Hệ thống hỗ trợ tìm kiếm tour, xem lịch khởi hành, đặt tour, quản lý thanh toán, thông tin hướng dẫn viên và đánh giá chuyến đi.",
      "Website được xây dựng phục vụ mục đích học tập và mô phỏng nghiệp vụ quản lý du lịch.",
    ],
  },
  {
    id: "booking",
    title: "Hướng dẫn đặt tour",
    icon: CalendarCheck,
    steps: [
      "Đăng nhập hoặc đăng ký tài khoản khách hàng.",
      "Truy cập danh sách tour và lựa chọn chuyến đi.",
      "Xem thông tin tour và chọn lịch khởi hành phù hợp.",
      "Nhập thông tin đặt tour và gửi yêu cầu.",
      "Chờ quản trị viên xác nhận yêu cầu đặt tour.",
      "Thực hiện thanh toán khi đơn đặt tour được duyệt.",
    ],
  },
  {
    id: "payment",
    title: "Hướng dẫn thanh toán",
    icon: CreditCard,
    paragraphs: [
      "VietTour hỗ trợ tiền mặt, chuyển khoản ngân hàng và thanh toán online trong phạm vi mô phỏng.",
      "Sau khi đơn đặt tour được duyệt, khách hàng có thể tạo yêu cầu thanh toán.",
      "Quản trị viên xác nhận thanh toán để cập nhật trạng thái đơn đặt tour.",
      "Đây là hệ thống demo, không phải cổng thanh toán trực tuyến thực tế. Không chuyển tiền thật dựa trên thông tin mô phỏng.",
    ],
  },
  {
    id: "cancel",
    title: "Thông tin hủy tour",
    icon: CalendarX,
    paragraphs: [
      "Khả năng hủy tour phụ thuộc vào trạng thái đơn đặt tour và các chức năng hiện có của hệ thống.",
      "Khách hàng có thể kiểm tra thông tin đơn đặt tour trong tài khoản cá nhân.",
      "Dự án chưa công bố chính sách phí hủy hoặc hoàn tiền thương mại chính thức.",
    ],
  },
  {
    id: "security",
    title: "Bảo mật tài khoản",
    icon: ShieldCheck,
    steps: [
      "Sử dụng mật khẩu mạnh và không chia sẻ mật khẩu.",
      "Không cung cấp thông tin ngân hàng thật cho hệ thống demo.",
      "Đăng xuất sau khi sử dụng thiết bị công cộng.",
      "Chỉ sử dụng tài khoản được cấp quyền phù hợp.",
    ],
  },
];

const faqs = [
  {
    question: "Tôi có cần tài khoản để đặt tour không?",
    answer: "Có. Bạn cần đăng nhập bằng tài khoản khách hàng để thực hiện đặt tour.",
  },
  {
    question: "Khi nào tôi được xem thông tin hướng dẫn viên?",
    answer: "Khi đơn đặt tour đã thanh toán và lịch khởi hành có hướng dẫn viên được phân công.",
  },
  {
    question: "VietTour có xử lý giao dịch ngân hàng thật không?",
    answer: "Không. Chức năng thanh toán hiện tại phục vụ mô phỏng nghiệp vụ trong dự án học tập.",
  },
  {
    question: "Tôi có thể xem lại các đơn đặt tour không?",
    answer: "Có. Bạn có thể đăng nhập và truy cập chức năng quản lý đơn đặt tour của mình.",
  },
];

export default function Support() {
  const { hash, key } = useLocation();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!hash) {
        window.scrollTo(0, 0);
        return;
      }

      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ block: "start" });
    });

    return () => cancelAnimationFrame(frame);
  }, [hash, key]);

  return (
    <div className="min-h-screen bg-slate-50">

      <section className="bg-slate-900 px-6 py-16 text-center text-white">
        <CircleHelp
          size={48}
          className="mx-auto mb-5 text-sky-400"
        />

        <h1 className="text-3xl font-bold md:text-4xl">
          Trung tâm hỗ trợ VietTour
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-slate-300">
          Tìm hiểu cách đặt tour, thanh toán và sử dụng
          các chức năng của hệ thống VietTour.
        </p>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[240px_1fr]">

        <aside>
          <nav
            aria-label="Danh mục hỗ trợ"
            className="rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24"
          >
            <h2 className="mb-4 font-semibold text-slate-900">
              Danh mục hỗ trợ
            </h2>

            <div className="flex flex-col gap-2">
              {sections.map(({ id, title }) => (
                <Link
                  key={id}
                  to={`/support#${id}`}
                  className="rounded-lg px-3 py-3 text-sm text-slate-600 no-underline hover:bg-sky-50 hover:text-sky-700"
                >
                  {title}
                </Link>
              ))}

              <Link
                to="/support#faq"
                className="rounded-lg px-3 py-3 text-sm text-slate-600 no-underline hover:bg-sky-50 hover:text-sky-700"
              >
                Câu hỏi thường gặp
              </Link>
            </div>
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">

          {sections.map(({
            id,
            title,
            icon: Icon,
            paragraphs,
            steps,
          }) => (
            <section
              key={id}
              id={id}
              className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="shrink-0 rounded-xl bg-sky-50 p-3 text-sky-600">
                  <Icon size={25} />
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  {title}
                </h2>
              </div>

              {paragraphs?.map(paragraph => (
                <p
                  key={paragraph}
                  className="mb-3 text-sm leading-7 text-slate-600"
                >
                  {paragraph}
                </p>
              ))}

              {steps && (
                <ol className="space-y-3">
                  {steps.map((step, index) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-100 font-semibold text-sky-700">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          ))}

          <section
            id="faq"
            className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
          >
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              Câu hỏi thường gặp
            </h2>

            <div className="space-y-3">
              {faqs.map(({ question, answer }) => (
                <details
                  key={question}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <summary className="cursor-pointer font-medium text-slate-800">
                    {question}
                  </summary>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <div className="rounded-2xl bg-slate-900 p-8 text-center text-white">
            <h2 className="text-xl font-bold">
              Sẵn sàng khám phá Việt Nam?
            </h2>

            <p className="mt-3 text-sm text-slate-300">
              Tìm kiếm chuyến đi phù hợp cùng VietTour.
            </p>

            <Link
              to="/tours"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 font-medium text-white no-underline hover:bg-sky-700"
            >
              Khám phá các tour
              <ArrowRight size={18} />
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}