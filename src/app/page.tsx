import Image from "next/image";

export default function Home() {
  return (
    <div className="p-maintenance">
      <div className="p-maintenance__inner">
        <div className="p-maintenance__logo">
          <Image
            src="/images/logo.svg" // public/images/ 内のファイル名に合わせる
            alt="NS PRODUCE"
            width={200}
            height={50}
            priority
          />
        </div>
        <p className="p-maintenance__en">MAINTENANCE</p>
        <h1 className="p-maintenance__title">現在サイトリニューアル中です</h1>
        <p className="p-maintenance__text">
          ただいま新サイトの公開に向けて準備を行っております。<br />
          公開まで今しばらくお待ちください。
        </p>
      </div>
    </div>
  );
}