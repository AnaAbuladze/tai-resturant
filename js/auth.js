let registerSms = document.getElementById("registerSms");
let savedPassword = "";

function register(e) {
  e.preventDefault();

  let formInfo = new FormData(e.target);
  let finalForm = Object.fromEntries(formInfo);

  savedPassword = finalForm.password;

  registerSms.style.color = "blue";
  registerSms.innerText = "Creating account...";

  fetch("https://api.everrest.educata.dev/auth/sign_up", {
    method: "POST",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(finalForm),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log(" Register response:", data);

      if (data.error) {
        registerSms.style.color = "red";
        registerSms.innerHTML = ` ${data.error}`;
        throw new Error(data.error);
      }

      registerSms.style.color = "blue";
      registerSms.innerHTML = " Sending verification email...";

      return fetch("https://api.everrest.educata.dev/auth/verify_email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: finalForm.email }),
      });
    })
    .then((res) => {
      console.log(" Verify email HTTP status:", res.status);
      if (!res || !res.ok) {
        throw new Error("Failed to send verification email");
      }
      return res.json();
    })
    .then((verifyData) => {
      console.log(" Verify email response:", verifyData);

      if (verifyData.error) {
        throw new Error(verifyData.error);
      }

      registerSms.style.color = "orange";
      registerSms.innerHTML = `
         <strong>Verification email sent!</strong><br>
        <small style="display: block; margin-top: 8px; line-height: 1.5;">
           Check your inbox: <strong>${finalForm.email}</strong><br>
           Click the verification link in the email<br>
           Waiting for you to verify...
        </small>
      `;

      console.log(
        " Waiting 10 seconds before checking (give user time to open email)...",
      );

      setTimeout(() => {
        console.log(
          " 10 second delay complete, starting verification check...",
        );
        checkVerificationStatus(finalForm.email, savedPassword);
      }, 10000);
    })
    .catch((err) => {
      console.error(" Registration error:", err);
      registerSms.style.color = "red";
      registerSms.innerHTML = ` ${err.message || "Server error. Try again."}`;
    });
}

function checkVerificationStatus(email, password) {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(" Starting verification check");
  console.log(" Email:", email);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  let attemptCount = 0;
  let pollingStopped = false;

  function checkNow() {
    if (pollingStopped) {
      console.log(" Polling stopped");
      return;
    }

    attemptCount++;

    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 Attempt #${attemptCount} - ${new Date().toLocaleTimeString()}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    fetch("https://api.everrest.educata.dev/auth/sign_in", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    })
      .then((res) => {
        console.log(` Status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        console.log(" Response:", data);

        if (data.access_token) {
          console.log(" Verified! Redirecting...");

          pollingStopped = true;

          registerSms.style.color = "green";
          registerSms.innerHTML = `
             <strong>Email verified successfully!</strong><br>
            <small style="display: block; margin-top: 8px;">
               Redirecting to login page...
            </small>
          `;

          setTimeout(() => {
            window.location.href = "login.html";
          }, 2000);
        } else {
          console.log(` Not verified yet: ${data.error || data.message}`);

          registerSms.style.color = "orange";
          registerSms.innerHTML = `
             <strong>Waiting for verification...</strong><br>
            <small style="display: block; margin-top: 8px; line-height: 1.5;">
               Email sent to: <strong>${email}</strong><br>
               Please click the verification link in your email<br>
               Checking... (attempt ${attemptCount})
            </small>
            <small style="display: block; margin-top: 8px; color: #666;">
               Check spam folder if you don't see it
            </small>
          `;

          if (!pollingStopped && attemptCount < 100) {
            console.log("⏭️ Will check again in 5 seconds...");
            setTimeout(checkNow, 5000);
          }
        }
      })
      .catch((err) => {
        console.error(" Error:", err);

        registerSms.style.color = "orange";
        registerSms.innerHTML = `
           <strong>Waiting for verification...</strong><br>
          <small style="display: block; margin-top: 8px; line-height: 1.5;">
             Email sent to: <strong>${email}</strong><br>
             Please click the verification link<br>
             Attempt ${attemptCount}...
          </small>
        `;

        if (!pollingStopped && attemptCount < 100) {
          console.log("⏭ Retrying in 5 seconds...");
          setTimeout(checkNow, 5000);
        }
      });
  }

  console.log(" Starting first check...");
  checkNow();

  setTimeout(() => {
    console.log(" 5 minute timeout");
    pollingStopped = true;

    if (registerSms.innerHTML.includes("Waiting")) {
      registerSms.style.color = "red";
      registerSms.innerHTML = `
         <strong>Verification timeout</strong><br>
        <small style="display: block; margin-top: 8px; line-height: 1.5;">
           Please try logging in manually<br>
           Email: <strong>${email}</strong>
        </small>
      `;
    }
  }, 300000);
}
