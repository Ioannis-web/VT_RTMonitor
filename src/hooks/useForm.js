import { useCallback, useState } from "react";

export function useForm(initialState) {
  const [form, setForm] = useState(initialState);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const resetForm = useCallback((nextState = initialState) => {
    setForm(nextState);
  }, [initialState]);

  return { form, setForm, handleChange, resetForm };
}
