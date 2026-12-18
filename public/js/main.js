document.addEventListener("DOMContentLoaded", () => {

    // Navigation links
    const navLinks = document.querySelectorAll(".navbar nav a");

    navLinks.forEach(link => {

        link.addEventListener("click", (event) => {
            const targetId = link.getAttribute("href");

            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                event.preventDefault();

                targetSection.scrollIntoView({
                    behavior: "smooth"
                });
            }
        });

    });


    // Explore button
    const exploreButton = document.querySelector(".hero .primary-btn");

    if (exploreButton) {
        exploreButton.addEventListener("click", (event) => {
            event.preventDefault();

            document.querySelector("#game").scrollIntoView({
                behavior: "smooth"
            });
        });
    }


    console.log("NumQuest initialized successfully!");

});