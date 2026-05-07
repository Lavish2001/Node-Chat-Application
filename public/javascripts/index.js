/* LOGIN */

const loginBtn = document.getElementById("loginBtn");

loginBtn.addEventListener("click", async (e) => {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {

        const response = await fetch("/api/v1/user/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const result = await response.json();
        console.log(result);

        if (!response.ok) return alert(result.message);
        localStorage.setItem("chat-token", result.data);

        window.location.href = "/pages/welcome.html";

    } catch (err) {

        console.error(err.message);
        return alert("Server error");

    };

});


/* SIGNUP */

const signupBtn = document.getElementById("signupBtn");

signupBtn.addEventListener("click", async (e) => {

    e.preventDefault();

    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    try {

        const response = await fetch("/api/v1/user/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                firstName,
                lastName,
                email,
                password
            })
        });

        const result = await response.json();
        console.log(result);

        if (!response.ok) return alert(result.message);
        localStorage.setItem("chat-token", result.data);

        window.location.href = "/pages/welcome.html";

    } catch (err) {

        console.error(err.message);
        return alert("Server error");

    };

});