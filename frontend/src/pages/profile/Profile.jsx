import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthContext } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import toast from "react-hot-toast";
import { FaChevronLeft, FaSave, FaUser, FaQuoteLeft, FaCircle } from "react-icons/fa";
import Avatar from "../../components/Avatar";

const Profile = () => {
  const { authUser, setAuthUser } = useAuthContext();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(authUser.fullName || "");
  const [bio, setBio] = useState(authUser.bio || "Hey there! I am using ChitChat.");
  const [status, setStatus] = useState(authUser.status || "Active");
  const [profilePic, setProfilePic] = useState(authUser.profilePic || "");
  const [loading, setLoading] = useState(false);

  const presetAvatars = [
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%233b82f6"/><circle cx="50" cy="45" r="20" fill="%23ffdbb5"/><path d="M30 70c0-10 10-15 20-15s20 5 20 15v10H30V70z" fill="%231e3a8a"/><circle cx="43" cy="42" r="3" fill="%23000"/><circle cx="57" cy="42" r="3" fill="%23000"/><path d="M46 52s2 3 4 3 4-3 4-3" stroke="%23000" stroke-width="2" fill="none"/></svg>',
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%23ec4899"/><circle cx="50" cy="45" r="20" fill="%23ffdbb5"/><path d="M30 70c0-10 10-15 20-15s20 5 20 15v10H30V70z" fill="%234c0519"/><circle cx="43" cy="42" r="3" fill="%23000"/><circle cx="57" cy="42" r="3" fill="%23000"/><path d="M46 52s2 3 4 3 4-3 4-3" stroke="%23000" stroke-width="2" fill="none"/></svg>',
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%2310b981"/><circle cx="50" cy="45" r="20" fill="%23ffdbb5"/><path d="M30 70c0-10 10-15 20-15s20 5 20 15v10H30V70z" fill="%23064e3b"/><circle cx="43" cy="42" r="3" fill="%23000"/><circle cx="57" cy="42" r="3" fill="%23000"/><path d="M46 52s2 3 4 3 4-3 4-3" stroke="%23000" stroke-width="2" fill="none"/></svg>',
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%23f59e0b"/><circle cx="50" cy="45" r="20" fill="%23ffdbb5"/><path d="M30 70c0-10 10-15 20-15s20 5 20 15v10H30V70z" fill="%2378350f"/><circle cx="43" cy="42" r="3" fill="%23000"/><circle cx="57" cy="42" r="3" fill="%23000"/><path d="M46 52s2 3 4 3 4-3 4-3" stroke="%23000" stroke-width="2" fill="none"/></svg>',
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%238b5cf6"/><circle cx="50" cy="45" r="20" fill="%23ffdbb5"/><path d="M30 70c0-10 10-15 20-15s20 5 20 15v10H30V70z" fill="%232e1065"/><circle cx="43" cy="42" r="3" fill="%23000"/><circle cx="57" cy="42" r="3" fill="%23000"/><path d="M46 52s2 3 4 3 4-3 4-3" stroke="%23000" stroke-width="2" fill="none"/></svg>'
  ];

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, bio, status, profilePic }),
      });
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      const updatedUser = { ...authUser, ...data };
      localStorage.setItem("chat-user", JSON.stringify(updatedUser));
      setAuthUser(updatedUser);
      toast.success("Profile updated successfully!");
      navigate("/");
    } catch (error) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (s) => {
    switch (s) {
      case "Active": return "text-green-500";
      case "Away": return "text-orange-500";
      case "Do Not Disturb": return "text-red-500";
      default: return "text-gray-500";
    }
  };

  return (
    <div className="w-full max-w-[650px] p-8 glass-panel mx-auto my-8 text-[var(--text-main)] rounded-[2.5rem]">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-[var(--panel-border)]">
        <Link to="/" className="flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors">
          <FaChevronLeft />
          <span className="font-semibold text-sm">Back to Chat</span>
        </Link>
        <h2 className="serif-heading text-3xl font-normal text-[var(--text-main)]">
          My Profile
        </h2>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Avatar Section */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative group">
            <Avatar
              src={profilePic}
              name={fullName}
              className="w-24 h-24 border-4 border-[var(--accent)] object-cover shadow-lg group-hover:opacity-85 transition-opacity"
            />
          </div>
          <div className="w-full text-center">
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] block mb-3">
              Select from Preset Avatars
            </label>
            <div className="flex justify-center gap-3 overflow-x-auto py-2">
              {presetAvatars.map((avUrl, index) => (
                <img
                  key={index}
                  src={avUrl}
                  alt={`preset-${index}`}
                  onClick={() => setProfilePic(avUrl)}
                  className={`w-12 h-12 rounded-full cursor-pointer border-2 transition-transform hover:scale-110 ${
                    profilePic === avUrl ? "border-[var(--accent)] scale-105 shadow-md" : "border-[var(--panel-border)]"
                  }`}
                />
              ))}
            </div>
            <input
              type="text"
              placeholder="Or enter custom Image URL..."
              value={profilePic}
              onChange={(e) => setProfilePic(e.target.value)}
              className="w-full mt-3 px-3 py-2 text-sm bg-[var(--input-bg)] border border-[var(--panel-border)] rounded-xl text-[var(--text-main)] placeholder-slate-400 focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Info Grid */}
        <div className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 flex items-center gap-1.5">
              <FaUser className="text-[9px]" /> Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-[var(--input-bg)] border border-[var(--panel-border)] rounded-xl text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] transition-colors shadow-inner"
            />
          </div>

          {/* Username (read-only) */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Username (Cannot be changed)
            </label>
            <input
              type="text"
              disabled
              value={authUser.username}
              className="w-full px-4 py-2.5 text-sm bg-black/5 border border-[var(--panel-border)] rounded-xl text-[var(--text-muted)] cursor-not-allowed"
            />
          </div>

          {/* Status Select */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 flex items-center gap-1.5">
              <FaCircle className={`text-[9px] ${getStatusColor(status)}`} /> Account Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-[var(--input-bg)] border border-[var(--panel-border)] rounded-xl text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] transition-colors cursor-pointer"
            >
              <option value="Active" className="bg-[var(--input-bg)] text-[var(--text-main)]">Active (Online)</option>
              <option value="Away" className="bg-[var(--input-bg)] text-[var(--text-main)]">Away</option>
              <option value="Do Not Disturb" className="bg-[var(--input-bg)] text-[var(--text-main)]">Do Not Disturb</option>
            </select>
          </div>

          {/* Bio */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 flex items-center gap-1.5">
              <FaQuoteLeft className="text-[9px]" /> Biography
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about yourself..."
              className="w-full px-4 py-2.5 text-sm bg-[var(--input-bg)] border border-[var(--panel-border)] rounded-xl text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] transition-colors resize-none shadow-inner"
            />
          </div>
        </div>

        {/* Theme Settings */}
        <div className="p-5 bg-black/5 border border-[var(--panel-border)] rounded-[1.5rem] space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Choose Website Theme</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: "glassmorphic", name: "Pinterest Cream", desc: "Warm clay & terracotta" },
              { id: "classic", name: "Midnight Slate", desc: "Warm dark charcoal" },
              { id: "cyberpunk", name: "Lavender Lilac", desc: "Soft pastel purple" },
              { id: "forest", name: "Emerald Forest", desc: "Sage & green eco" }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all hover:scale-[1.03] ${
                  theme === t.id
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text-main)]"
                    : "border-[var(--panel-border)] bg-[var(--input-bg)] text-[var(--text-muted)]"
                }`}
              >
                <span className="font-bold text-xs">{t.name}</span>
                <span className="text-[9px] text-[var(--text-muted)] leading-tight mt-1">{t.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold rounded-xl shadow-lg flex items-center justify-center gap-2 hover-scale disabled:opacity-50 transition-colors"
        >
          <FaSave />
          <span>{loading ? "Saving..." : "Save Changes"}</span>
        </button>
      </form>
    </div>
  );
};

export default Profile;
