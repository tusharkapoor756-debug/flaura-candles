import fs from 'fs';
import path from 'path';
import DynamicAnnouncementBar from '@/components/DynamicAnnouncementBar';

export default function AboutPage() {
  const filePath = path.join(process.cwd(), 'src', 'app', 'flaura-raw-about.html');
  const htmlContent = fs.readFileSync(filePath, 'utf-8');

  return (
    <>
      <DynamicAnnouncementBar />
      <div
        id="flaura-production-about"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    </>
  );
}
