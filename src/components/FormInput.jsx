import { formatLabel } from "../utils/formatters";

function FormInput({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
  options = [],
  min,
  step,
  rows = 4,
  disabled = false,
}) {
  const id = `field-${name}`;

  const renderInput = () => {
    if (type === "textarea") {
      return (
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          rows={rows}
          className="form-control"
        />
      );
    }

    if (type === "select") {
      return (
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className="form-control"
        >
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => {
            const normalizedOption =
              typeof option === "string"
                ? { value: option, label: formatLabel(option) }
                : option;

            return (
              <option key={normalizedOption.value} value={normalizedOption.value}>
                {normalizedOption.label}
              </option>
            );
          })}
        </select>
      );
    }

    return (
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        step={step}
        disabled={disabled}
        className="form-control"
      />
    );
  };

  return (
    <label htmlFor={id} className="form-group">
      <span>{label}</span>
      {renderInput()}
    </label>
  );
}

export default FormInput;
