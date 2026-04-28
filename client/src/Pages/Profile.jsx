import React, { useEffect, useState } from "react";
import axios from "axios";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(res.data);
      } catch (err) {
        setError("Failed to load profile.");
      }
    };
    fetchProfile();
  }, []);

  if (error) return <div style={{ color: 'red' }}>{error}</div>;
  if (!profile) return <div>Loading profile...</div>;

return (
  <div style={{ maxWidth: 500, margin: "60px auto", textAlign: "center" }}>
    <h2 style={{ fontSize: '3rem', marginBottom: 32 }}>{profile.name}'s Profile</h2>
    <p style={{ fontSize: '1.75rem', marginBottom: 18 }}><strong>Email:</strong> {profile.email}</p>
    <p style={{ fontSize: '1.75rem' }}><strong>Role:</strong> {profile.role}</p>
  </div>
);
};

export default Profile;