import { useToast } from '../core/toast';

export function Toast() {
  const { message } = useToast();
  if (!message) return null;
  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}
