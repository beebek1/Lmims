
import { LoaderCircle } from "lucide-react";

interface LoadingButtonProps {
  type?: "button" | "submit" | "reset";
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

export default function LoadingButton({
  type = "button",
  loading = false,
  loadingText = "Loading...",
  disabled = false,
  className = "",
  children,
  onClick,
}: LoadingButtonProps) {
  return (
    <button
      type={type}
      disabled={loading || disabled}
      onClick={onClick}
      className={className}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <LoaderCircle size={18} className="animate-spin" />
          {loadingText}
        </span>
      ) : (
        children
      )}
    </button>
  );
}
