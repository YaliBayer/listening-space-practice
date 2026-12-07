const form = document.querySelector(".registration-form");

if (form) {
  const status = form.querySelector(".form-status");
  const progress = form.querySelector(".form-progress");
  const progressBar = progress.querySelector(".progress-track span");
  const progressLabel = progress.querySelector("strong");

  const progressItems = [
    () => form.elements.name.value.trim() !== "",
    () => form.elements.phone.value.trim() !== "",
    () => form.elements.email.value.trim() !== "",
    () => form.elements.profession.value.trim() !== "",
    () => form.elements.superpower.value.trim() !== "",
    () => form.querySelectorAll('input[name="community_goals"]:checked').length > 0,
    () => form.querySelectorAll('input[name="availability"]:checked').length > 0,
    () => form.elements.notes.value.trim() !== "",
  ];

  const updateProgress = () => {
    const completed = progressItems.filter((isComplete) => isComplete()).length;
    const percentage = Math.round((completed / progressItems.length) * 100);

    progressBar.style.width = `${percentage}%`;
    progressLabel.textContent = `${percentage}%`;
    progress.setAttribute("aria-valuenow", percentage);
  };

  form.addEventListener("input", updateProgress);
  form.addEventListener("change", updateProgress);
  updateProgress();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      status.textContent = "יש למלא את כל שדות החובה לפני השליחה.";
      status.classList.remove("is-success");
      return;
    }

    const endpoint = form.dataset.endpoint.trim();

    if (!endpoint) {
      status.textContent =
        "הטופס עדיין לא מחובר לשירות קבלת תשובות. הפרטים נשארו בטופס ולא נשלחו.";
      status.classList.remove("is-success");
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    status.textContent = "שולחים את השאלון...";
    status.classList.remove("is-success");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Form submission failed with status ${response.status}`);
      }

      form.reset();
      updateProgress();
      status.textContent = "תודה! השאלון התקבל וניפגש בקרוב.";
      status.classList.add("is-success");
    } catch (error) {
      console.error("Unable to submit registration form:", error);
      status.textContent =
        "לא הצלחנו לשלוח את השאלון. כדאי לנסות שוב בעוד כמה דקות.";
      status.classList.remove("is-success");
    } finally {
      submitButton.disabled = false;
    }
  });
}
