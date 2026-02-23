import React, { useContext } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "./../context/AuthContext";
import { loginUser } from "../services/authService";
import toast from "react-hot-toast";
import "../styles/login.css";

const Login = () => {
  const { dispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    dispatch({ type: "LOGIN_START" });
    try {
      const result = await loginUser(data);
      if (result.token) localStorage.setItem("token", result.token);
      dispatch({ type: "LOGIN_SUCCESS", payload: result.data });
      toast.success(`Welcome back, ${result.data?.username || "traveller"}! 🙏`);
      navigate("/home");
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Login failed";
      dispatch({ type: "LOGIN_FAILURE", payload: msg });
      toast.error(msg);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-logo">🏛️</div>
          <h2 className="auth-title">Welcome Back</h2>
          <p className="auth-subtitle">Sign in to Samyati and explore India's heritage</p>

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className={errors.email ? "input-error" : ""}
                {...register("email", {
                  required: "Email is required",
                  pattern: { value: /\S+@\S+\.\S+/, message: "Invalid email" },
                })}
              />
              {errors.email && <span className="field-error">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Your password"
                className={errors.password ? "input-error" : ""}
                {...register("password", { required: "Password is required" })}
              />
              {errors.password && <span className="field-error">{errors.password.message}</span>}
            </div>

            <div className="auth-forgot">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <button type="submit" className="auth-btn" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Sign Up</Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Login;
