import Layout from "./Layout";
import { AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

export default function PlaceholderPage({
  title,
  description,
  icon,
}: PlaceholderPageProps) {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-96 text-center">
        <div className="mb-6">
          {icon || <AlertCircle className="w-16 h-16 text-primary mx-auto" />}
        </div>
        <h1 className="text-3xl font-bold text-primary mb-4">{title}</h1>
        <p className="text-muted-foreground max-w-md mb-8">{description}</p>
        <Link
          to="/dashboard"
          className="bg-accent text-accent-foreground font-semibold px-6 py-3 rounded-lg hover:bg-yellow-500 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </Layout>
  );
}
