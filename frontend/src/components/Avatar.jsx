import { useState } from "react";

const Avatar = ({ src, name, className = "w-10 h-10" }) => {
  const [imgError, setImgError] = useState(!src);

  const getInitials = (fullName) => {
    if (!fullName) return "?";
    const parts = fullName.trim().split(" ");
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const getGradientClass = (fullName) => {
    const gradients = [
      "from-pink-500 to-rose-500",
      "from-purple-500 to-indigo-500",
      "from-blue-500 to-sky-500",
      "from-emerald-500 to-teal-500",
      "from-amber-500 to-orange-500"
    ];
    if (!fullName) return gradients[0];
    const index = fullName.length % gradients.length;
    return gradients[index];
  };

  if (imgError) {
    return (
      <div className={`${className} rounded-full bg-gradient-to-tr ${getGradientClass(name)} flex items-center justify-center text-white font-bold select-none shadow-md border border-white/20`}>
        <span className="text-xs uppercase tracking-wider">{getInitials(name)}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name || "user profile"}
      onError={() => setImgError(true)}
      className={`${className} rounded-full object-cover`}
    />
  );
};

export default Avatar;
