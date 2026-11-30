import { useState } from "react";
import { Link, createSearchParams } from "react-router-dom";
import { MapPin } from "lucide-react";

export default function DestinationCard({ destination }) {
  const [failedImage, setFailedImage] = useState(null);

  return (
    <Link
      to={{ pathname: "/tours", search: createSearchParams({ province: destination.province }).toString() }}
      className="overflow-hidden rounded-xl bg-white text-slate-800 no-underline shadow-sm ring-1 ring-slate-200 hover:shadow-lg"
    >
      {destination.image_url && failedImage !== destination.image_url ? (
        <img
          src={destination.image_url}
          alt={destination.name}
          loading="lazy"
          onError={() => setFailedImage(destination.image_url)}
          className="block h-36 w-full object-cover"
        />
      ) : (
        <div className="flex h-36 items-center justify-center bg-linear-to-br from-emerald-50 to-sky-100 text-sky-600">
          <MapPin size={40} />
        </div>
      )}

      <div className="p-4">
        <h3 className="m-0 text-base">{destination.name}</h3>
        <p className="mb-0 text-sm text-slate-500">{destination.province}</p>
      </div>
    </Link>
  );
}
