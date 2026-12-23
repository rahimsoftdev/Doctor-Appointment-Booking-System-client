import {
  FaBaby,
  FaBone,
  FaBrain,
  FaEye,
  FaHeartbeat,
  FaStethoscope,
  FaTooth,
  FaUserMd,
} from "react-icons/fa";

// Shared medical specialties used on Home page and Doctors filter bar
export const SPECIALTIES = [
  {
    name: "Cardiology",
    description: "Heart & blood pressure care",
    icon: FaHeartbeat,
  },
  {
    name: "Dermatology",
    description: "Skin, hair & allergy treatment",
    icon: FaUserMd,
  },
  {
    name: "Medicine",
    description: "General & internal physicians",
    icon: FaStethoscope,
  },
  {
    name: "Pediatrics",
    description: "Newborn & child healthcare",
    icon: FaBaby,
  },
  {
    name: "Neurology",
    description: "Brain, nerve & migraine care",
    icon: FaBrain,
  },
  {
    name: "Orthopedics",
    description: "Bone, joint & spine care",
    icon: FaBone,
  },
  {
    name: "Eye Care",
    description: "Vision & ophthalmology exams",
    icon: FaEye,
  },
  {
    name: "Dental",
    description: "Oral health & dental surgery",
    icon: FaTooth,
  },
];
