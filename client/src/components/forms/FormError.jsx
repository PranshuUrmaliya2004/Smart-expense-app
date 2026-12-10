export default function FormError({ message }) {
  return (
    <div className="form-error" role="alert">
      {message}
    </div>
  );
}
