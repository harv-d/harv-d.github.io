let authorLinks = document.querySelectorAll(".authorLink");

for (let link of authorLinks) {
    link.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo(event) {
    event.preventDefault();

    let authorId = this.dataset.authorId;

    let url = `/api/author/${authorId}`;

    let response = await fetch(url);
    let data = await response.json();

    let author = data[0];

    document.querySelector("#authorInfo").innerHTML = `
        <h2>${author.firstName} ${author.lastName}</h2>

        <img src="${author.portrait}"
             alt="${author.firstName} ${author.lastName}"
             width="150">

        <p><strong>Date of Birth:</strong> ${author.dob.substring(0, 10)}</p>
        <p><strong>Date of Death:</strong> ${author.dod ? author.dod.substring(0, 10) : "N/A"}</p>
        <p><strong>Sex:</strong> ${author.sex}</p>
        <p><strong>Profession:</strong> ${author.profession}</p>
        <p><strong>Country:</strong> ${author.country}</p>
        <p><strong>Biography:</strong> ${author.biography}</p>
    `;

    let myModal = new bootstrap.Modal(
        document.getElementById("authorModal")
    );
    
    myModal.show();
}