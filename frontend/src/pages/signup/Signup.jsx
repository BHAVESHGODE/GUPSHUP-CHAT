import { useState } from "react";
import { Link } from "react-router-dom";
import useSignup from "../../hooks/useSignup";
import { FaUser, FaLock, FaUserPlus } from "react-icons/fa";

const SignUp = () => {
  const [inputs, setInputs] = useState({
    fullName: "",
    username: "",
    password: "",
    confirmPassword: "",
    gender: "",
  });

  const { loading, signup } = useSignup();

  const handleGenderSelect = (gender) => {
    setInputs({ ...inputs, gender });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await signup(inputs);
  };

  return (
    <div className="w-full max-w-[1000px] flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 p-4 md:p-8 animate-fade-in text-[var(--text-main)]">
      
      {/* Left side Product Presentation Column (Pinterest style) */}
      <div className="hidden md:flex flex-col justify-center max-w-[480px] text-left space-y-6 select-none">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--panel-bg)] border border-[var(--panel-border)] w-fit text-[10px] uppercase tracking-wider text-[var(--accent)] font-bold shadow-sm">
          🍃 ChitChat Express v2.0
        </div>
        <h1 className="serif-heading text-6xl font-normal leading-[1.05] tracking-tight text-[var(--text-main)]">
          Conversations,<br />made cozy.
        </h1>
        <p className="text-[var(--text-muted)] text-sm leading-relaxed">
          Step into a clean, thoughtfully curated messaging space. Switch between handmade organic themes, verify active statuses in real-time, and call friends with simulated, responsive overlay views.
        </p>
        
        {/* Mock chat preview bubbles */}
        <div className="p-6 bg-[var(--panel-bg)] border border-[var(--panel-border)] rounded-[2rem] space-y-4 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-[var(--accent)]/5 rounded-full blur-xl pointer-events-none" />
          
          <div className="flex gap-2.5 items-start">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-[10px] font-bold text-white shadow-md">
              AS
            </div>
            <div className="bg-white/80 border border-[var(--panel-border)] rounded-2xl rounded-tl-none px-4 py-2.5 text-xs text-[var(--text-main)] max-w-[80%] leading-relaxed shadow-sm">
              Hey! Did you check out the new Emerald Forest theme? It's so calming! 🌲💚
            </div>
          </div>
          
          <div className="flex gap-2.5 items-start justify-end">
            <div className="bg-[var(--accent)] rounded-2xl rounded-tr-none px-4 py-2.5 text-xs text-white max-w-[80%] leading-relaxed shadow-md">
              Yes, I'm using the terracotta theme right now! Dynamic typing indicators work smoothly! 🎨✨
            </div>
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-orange-600 to-red-500 flex items-center justify-center text-[10px] font-bold text-white shadow-md">
              ME
            </div>
          </div>
        </div>
      </div>

      {/* Right side signup card Form Column */}
      <div className="w-full max-w-[420px] p-8 glass-panel relative overflow-hidden shadow-2xl rounded-[2rem]">
        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="serif-heading text-4xl font-normal text-[var(--text-main)]">
            Create Account
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-2">
            Sign up to connect and communicate securely
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
              <FaUser className="text-[9px]" /> Full Name
            </label>
            <input
              type="text"
              required
              value={inputs.fullName}
              onChange={(e) => setInputs({ ...inputs, fullName: e.target.value })}
              placeholder="e.g. Aarav Sharma"
              className="w-full px-4 py-2.5 text-sm bg-[var(--input-bg)] border border-[var(--panel-border)] rounded-xl text-[var(--text-main)] placeholder-slate-400 focus:outline-none focus:border-[var(--accent)] transition-all focus:ring-1 focus:ring-[var(--accent)] shadow-inner"
            />
          </div>

          {/* Username */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
              <FaUser className="text-[9px]" /> Username
            </label>
            <input
              type="text"
              required
              value={inputs.username}
              onChange={(e) => setInputs({ ...inputs, username: e.target.value })}
              placeholder="e.g. aarav_sharma"
              className="w-full px-4 py-2.5 text-sm bg-[var(--input-bg)] border border-[var(--panel-border)] rounded-xl text-[var(--text-main)] placeholder-slate-400 focus:outline-none focus:border-[var(--accent)] transition-all focus:ring-1 focus:ring-[var(--accent)] shadow-inner"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
              <FaLock className="text-[9px]" /> Password
            </label>
            <input
              type="password"
              required
              value={inputs.password}
              onChange={(e) => setInputs({ ...inputs, password: e.target.value })}
              placeholder="Min. 6 characters"
              className="w-full px-4 py-2.5 text-sm bg-[var(--input-bg)] border border-[var(--panel-border)] rounded-xl text-[var(--text-main)] placeholder-slate-400 focus:outline-none focus:border-[var(--accent)] transition-all focus:ring-1 focus:ring-[var(--accent)] shadow-inner"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
              <FaLock className="text-[9px]" /> Confirm Password
            </label>
            <input
              type="password"
              required
              value={inputs.confirmPassword}
              onChange={(e) => setInputs({ ...inputs, confirmPassword: e.target.value })}
              placeholder="Re-enter password"
              className="w-full px-4 py-2.5 text-sm bg-[var(--input-bg)] border border-[var(--panel-border)] rounded-xl text-[var(--text-main)] placeholder-slate-400 focus:outline-none focus:border-[var(--accent)] transition-all focus:ring-1 focus:ring-[var(--accent)] shadow-inner"
            />
          </div>

          {/* Gender Select buttons */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Select Gender
            </label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => handleGenderSelect("male")}
                className={`flex-1 py-2 rounded-lg border text-xs font-semibold transition-all hover:scale-[1.01] ${
                  inputs.gender === "male"
                    ? "bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text-main)]"
                    : "bg-[var(--input-bg)] border-[var(--panel-border)] text-[var(--text-muted)]"
                }`}
              >
                Male
              </button>
              <button
                type="button"
                onClick={() => handleGenderSelect("female")}
                className={`flex-1 py-2 rounded-lg border text-xs font-semibold transition-all hover:scale-[1.01] ${
                  inputs.gender === "female"
                    ? "bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--text-main)]"
                    : "bg-[var(--input-bg)] border-[var(--panel-border)] text-[var(--text-muted)]"
                }`}
              >
                Female
              </button>
            </div>
          </div>

          {/* Already have an account Redirect */}
          <div className="text-right">
            <Link
              to="/login"
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors inline-block"
            >
              Already have an account? <span className="font-semibold text-[var(--accent)]">Login</span>
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold rounded-xl shadow-lg flex items-center justify-center gap-2 hover-scale disabled:opacity-50 mt-2 transition-colors duration-200"
          >
            {loading ? (
              <span className="loading loading-spinner loading-sm text-white"></span>
            ) : (
              <>
                <FaUserPlus className="text-sm" />
                <span>Sign Up</span>
              </>
            )}
          </button>
        </form>
      </div>

    </div>
  );
};

export default SignUp;
