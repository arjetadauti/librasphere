import React from "react";
import { useAppContext } from "../context/AppContext";

export default function Toast() {
  const { toast } = useAppContext();
  return (
    <div className={`toast${toast.visible ? " show" : ""}`}>{toast.msg}</div>
  );
}
