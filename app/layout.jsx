import './globals.css';

export const metadata = {
  title: "Caster's Home Page",
  description: 'Casterの個人ホームページ。AIラジオ、自動化ツール、ダッシュボードなどの制作物を公開しています。',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
