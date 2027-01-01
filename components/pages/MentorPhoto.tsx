import Image from 'next/image';
import { initials } from './course-data';

/** Team photo when there is one, otherwise the instructor's initials in the design's photo box */
export default function MentorPhoto({ name, photo, sizes }: { name: string; photo?: string; sizes: string }) {
  return (
    <div className="ph0" style={{ position: 'relative', overflow: 'hidden' }}>
      {photo ? (
        <Image src={photo} alt={name.replace(/\(.*?\)/g, '').trim()} fill sizes={sizes} style={{ objectFit: 'cover' }} />
      ) : (
        <span className="ini" aria-hidden="true">
          {initials(name)}
        </span>
      )}
    </div>
  );
}
