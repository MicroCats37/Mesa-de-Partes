"use client";
interface ContentPageProps {
  children: React.ReactNode;
}

const ContentPage = ({ children }: ContentPageProps) => {
  return <div className="grid w-full p-4">{children}</div>;
};

export default ContentPage;
