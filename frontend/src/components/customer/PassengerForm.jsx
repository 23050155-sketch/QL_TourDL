const inputClass =
  "w-full rounded-lg border border-solid border-slate-300 px-3 py-3";

export default function PassengerForm({
  passengers,
  onChange,
  disabled,
}) {
  function update(index, field, value) {
    onChange(
      passengers.map((passenger, i) =>
        i === index
          ? { ...passenger, [field]: value }
          : passenger
      )
    );
  }

  return (
    <div className="grid gap-4">
      {passengers.map((passenger, index) => (
        <fieldset
          key={index}
          disabled={disabled}
          className="min-w-0 rounded-xl border border-solid border-slate-200 p-4"
        >
          <legend className="px-2 font-semibold text-sky-700">
            Hành khách {index + 1}
          </legend>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 md:col-span-2">
              Họ và tên *
              <input
                required
                minLength={2}
                maxLength={150}
                value={passenger.full_name} name={`passengers[${index}].full_name`}
                onChange={e =>
                  update(index, "full_name", e.target.value)
                }
                className={inputClass}
                placeholder="Nhập họ và tên"
              />
            </label>

            <label className="flex flex-col gap-2">
              Ngày sinh
              <input
                type="date"
                max={new Date().toLocaleDateString("en-CA")}
                value={passenger.date_of_birth} name={`passengers[${index}].date_of_birth`}
                onChange={e =>
                  update(index, "date_of_birth", e.target.value)
                }
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-2">
              Số điện thoại
              <input
                type="tel"
                maxLength={20}
                value={passenger.phone} name={`passengers[${index}].phone`}
                onChange={e =>
                  update(index, "phone", e.target.value)
                }
                className={inputClass}
              />
            </label>
          </div>
        </fieldset>
      ))}
    </div>
  );
}
