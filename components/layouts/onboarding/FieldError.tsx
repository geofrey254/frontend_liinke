import { FiAlertCircle } from "react-icons/fi";

type FieldErrorProps = {
  id: string;
  message?: string;
};

export default function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex items-center gap-2 text-sm text-red-600"
    >
      <FiAlertCircle className="shrink-0" aria-hidden />
      {message}
    </p>
  );
}
