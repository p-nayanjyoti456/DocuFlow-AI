interface PlaceholderProps {
  title: string;
}

export default function Placeholder({ title }: PlaceholderProps) {
  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800">
        {title}
      </h2>

      <p className="text-gray-500 mt-2">
        This section is coming soon.
      </p>
    </div>
  );
}