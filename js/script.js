let books = [];
let reservations = JSON.parse(localStorage.getItem("reservations")) || [];
let currentLang = "en";
let currentBook = null;

function loadBooks() {
    currentLang = document.getElementById("language").value;
    const csvFile = currentLang === "en" ? "data/Eng-books.csv" : "data/Mk-books.csv";

    Papa.parse(csvFile, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function(results){
            books = results.data.map(b => {
                if(currentLang === "en") {
                    return { id: b.Title+b.Author, title: b.Title, author: b.Author, genre: b.Type, cover: b.Image, description: b.Description };
                } else {
                    return { id: b.Наслов+b.Автор, title: b.Наслов, author: b.Автор, genre: b.Тип, cover: b.Слика, description: b.Опис };
                }
            });
            renderBooks(books);
            updateLanguageText();
        },
        error: function(err){ console.error("CSV parsing error:", err); }
    });
}

function updateLanguageText() {
    if(currentLang === "en"){
        document.getElementById("search").placeholder = "Search books by title or author...";
        document.getElementById("reservation-title").textContent = "My Reservations";
        document.getElementById("label-author").textContent = "Author:";
        document.getElementById("label-genre").textContent = "Type:";
    } else {
        document.getElementById("search").placeholder = "Пребарај книги по наслов или автор...";
        document.getElementById("reservation-title").textContent = "Мои Резервации";
        document.getElementById("label-author").textContent = "Автор:";
        document.getElementById("label-genre").textContent = "Тип:";
    }
}

function searchBooks(){
    const query = document.getElementById("search").value.toLowerCase();
    const filtered = books.filter(b => b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query));
    renderBooks(filtered);
}

function renderBooks(bookList){
    const container = document.getElementById("book-list");
    container.innerHTML = "";
    if(bookList.length === 0){
        container.innerHTML = currentLang==="en" ? "<p>No books found.</p>" : "<p>Нема пронајдени книги.</p>";
        return;
    }

    bookList.forEach(book=>{
        const card = document.createElement("div");
        card.className = "book-card";
        card.onclick = ()=>showModal(book);

        const isReserved = reservations.some(r=>r.id===book.id);
        const reserveText = isReserved ? (currentLang==="en" ? "Cancel" : "Откажи") : (currentLang==="en" ? "Reserve" : "Резервирај");

        card.innerHTML = `
            <img src="${book.cover}" alt="Book cover">
            <h3>${book.title}</h3>
            <p><b>${currentLang==="en"?"Author":"Автор"}:</b> ${book.author}</p>
            <p><b>${currentLang==="en"?"Type":"Тип"}:</b> ${book.genre}</p>
            <button onclick="event.stopPropagation(); ${isReserved ? `cancelReservation('${book.id}')` : `openReservationModal('${book.id}','${book.title}','${book.author}')`}">${reserveText}</button>
        `;
        container.appendChild(card);
    });
    renderReservations();
}

function openReservationModal(id,title,author){
    currentBook = {id,title,author};
    document.getElementById("reservation-book-title").textContent = title;
    document.getElementById("reservation-email").value = "";
    document.getElementById("reservation-date").value = "";
    document.getElementById("reservationModal").style.display = "block";
}

function closeReservationModal(){ document.getElementById("reservationModal").style.display = "none"; }

function confirmReservation(){
    const email = document.getElementById("reservation-email").value.trim();
    const date = document.getElementById("reservation-date").value;
    if(!email || !date){
        alert(currentLang==="en" ? "Please enter email and date." : "Ве молиме внесете е-пошта и датум.");
        return;
    }

    const index = reservations.findIndex(r=>r.id===currentBook.id);
    if(index > -1) reservations.splice(index,1);
    else reservations.push({id: currentBook.id, title: currentBook.title, author: currentBook.author, email, date});

    localStorage.setItem("reservations", JSON.stringify(reservations));
    renderBooks(books);
    closeReservationModal();

    //
    // Example: Send reservation to Formspree
    // Uncomment and replace "your-form-id" with your Formspree ID
    /*
    fetch("https://formspree.io/f/your-form-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            book: currentBook.title,
            author: currentBook.author,
            email: email,
            date: date
        })
    }).then(res => {
        if(res.ok) alert("Reservation sent successfully!");
        else alert("Error sending reservation.");
    }).catch(err => console.error(err));
    */
    //
}

function cancelReservation(id){
    reservations = reservations.filter(r => r.id !== id);
    localStorage.setItem("reservations", JSON.stringify(reservations));
    renderBooks(books);
}

function renderReservations(){
    const list = document.getElementById("reservation-list");
    list.innerHTML = "";
    if(reservations.length===0){
        list.innerHTML = currentLang==="en" ? "<li>No reservations.</li>" : "<li>Нема резервации.</li>";
        return;
    }
    reservations.forEach(b=>{
        const li = document.createElement("li");
        if(currentLang==="en"){
            li.textContent = `${b.title} by ${b.author} | ${b.email} | ${b.date}`;
        } else {
            li.textContent = `${b.title} од ${b.author} | ${b.email} | ${b.date}`;
        }
        list.appendChild(li);
    });
}

function showModal(book){
    document.getElementById("modal-cover").src = book.cover || "";
    document.getElementById("modal-title").textContent = book.title;
    document.getElementById("modal-author").textContent = book.author;
    document.getElementById("modal-genre").textContent = book.genre;
    document.getElementById("modal-description").textContent = book.description;
    document.getElementById("bookModal").style.display = "block";
}

function closeModal(){ document.getElementById("bookModal").style.display = "none"; }
window.onclick = function(e){
    if(e.target==document.getElementById("bookModal")) closeModal();
    if(e.target==document.getElementById("reservationModal")) closeReservationModal();
}

loadBooks();
