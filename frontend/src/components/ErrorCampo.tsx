export default function ErrorCampo({ texto }: { texto: string }) {
  return (
    <p role="alert" className="mt-1 min-h-5 text-right text-xs text-red-700">
      {texto}
    </p>
  );
}