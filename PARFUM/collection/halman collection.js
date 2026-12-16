
const productCards = document.querySelectorAll(".product-card");

const isTouchDevice = window.matchMedia("(hover: none)");

productCards.forEach(card => {

    card.addEventListener("click", () => {

        if (isTouchDevice.matches) {

            productCards.forEach(item => {

                if (item !== card) {
                    item.classList.remove("is-active");
                }

            });

            card.classList.toggle("is-active");

        }

    });

});
