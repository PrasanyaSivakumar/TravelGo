
// TRAVELGO BUS AND TRAIN BOOKING SYSTEM

let currentPassengers = 1;
let currentPrice = 0;
let selectedSeats = [];
let currentService = null;
let currentJourney = {};

// Sample travel services
const services = [
    {
        id: 1,
        name: "Express Bus",
        type: "bus",
        comfort: "AC",
        travelClass: "AC Seater",
        time: "08:00 AM",
        duration: "6 Hours",
        price: 850,
        image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600"
    },
    {
        id: 2,
        name: "Luxury Bus",
        type: "bus",
        comfort: "AC",
        travelClass: "AC Seater",
        time: "10:00 PM",
        duration: "7 Hours",
        price: 1200,
        image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600"
    },
    {
        id: 3,
        name: "Local Bus",
        type: "bus",
        comfort: "Non-AC",
        travelClass: "Non-AC Seater",
        time: "09:00 AM",
        duration: "7 Hours",
        price: 500,
        image: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600"
    },
    {
        id: 4,
        name: "Superfast Train",
        type: "train",
        comfort: "Non-AC",
        travelClass: "Sleeper",
        time: "06:00 PM",
        duration: "8 Hours",
        price: 700,
        image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600"
    },
    {
        id: 5,
        name: "Express Train",
        type: "train",
        comfort: "AC",
        travelClass: "3AC",
        time: "07:30 PM",
        duration: "7 Hours",
        price: 1200,
        image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600"
    },
    {
        id: 6,
        name: "Premium Train",
        type: "train",
        comfort: "AC",
        travelClass: "2AC",
        time: "09:00 PM",
        duration: "6 Hours",
        price: 1800,
        image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600"
    },
    {
        id: 7,
        name: "First Class Train",
        type: "train",
        comfort: "AC",
        travelClass: "First Class",
        time: "10:00 PM",
        duration: "6 Hours",
        price: 2500,
        image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=600"
    }
];

// Get saved information
function getUsers() {
    return JSON.parse(localStorage.getItem("travelUsers")) || [];
}

function getLoggedUser() {
    return JSON.parse(localStorage.getItem("loggedUser"));
}

function getBookings() {
    return JSON.parse(localStorage.getItem("travelBookings")) || [];
}

// Registration
document.getElementById("registerForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;

    let users = getUsers();

    if (users.some(user => user.email === email)) {
        alert("This email is already registered!");
        return;
    }

    users.push({
        name: name,
        email: email,
        password: password
    });

    localStorage.setItem("travelUsers", JSON.stringify(users));

    alert("Registration successful! Please login.");
    this.reset();
});

// Login
document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = getUsers().find(function(item) {
        return item.email === email && item.password === password;
    });

    if (!user) {
        alert("Invalid email or password!");
        return;
    }

    localStorage.setItem("loggedUser", JSON.stringify({
        name: user.name,
        email: user.email
    }));

    alert("Login successful! Welcome " + user.name);
    this.reset();

    updateUserStatus();
    displayBookingHistory();
});

// Update user information
function updateUserStatus() {
    const user = getLoggedUser();

    document.getElementById("userStatus").textContent =
        user ? "Welcome, " + user.name : "Welcome, Guest!";

    document.getElementById("logoutBtn").hidden = !user;

    displayBookingHistory();
}

// Logout
function logout() {
    localStorage.removeItem("loggedUser");

    document.getElementById("seatSection").hidden = true;

    updateUserStatus();

    alert("You have logged out successfully.");
}

// Update class filter
function updateClassOptions() {
    const type = document.getElementById("travelType").value;
    const classSelect = document.getElementById("travelClass");
    const comfortSelect = document.getElementById("comfort");

    classSelect.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All Classes";
    classSelect.appendChild(allOption);

    let classes = type === "bus"
        ? ["AC Seater", "Non-AC Seater"]
        : ["Sleeper", "3AC", "2AC", "First Class"];

    classes.forEach(function(item) {
        const option = document.createElement("option");
        option.value = item;
        option.textContent = item;
        classSelect.appendChild(option);
    });

    comfortSelect.value = "all";
    classSelect.value = "all";
}

document.getElementById("travelType").addEventListener(
    "change",
    updateClassOptions
);

document.getElementById("travelClass").addEventListener("change", function() {
    const value = this.value;
    const comfort = document.getElementById("comfort");

    if (value === "AC Seater" || value === "3AC" ||
        value === "2AC" || value === "First Class") {
        comfort.value = "AC";
    } else if (value === "Non-AC Seater" || value === "Sleeper") {
        comfort.value = "Non-AC";
    } else {
        comfort.value = "all";
    }
});

// Set minimum travel date
const dateInput = document.getElementById("travelDate");
dateInput.min = new Date().toISOString().split("T")[0];

// Search travel services
document.getElementById("bookingForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const from = document.getElementById("from").value.trim();
    const to = document.getElementById("to").value.trim();
    const date = document.getElementById("travelDate").value;
    const type = document.getElementById("travelType").value;
    const comfort = document.getElementById("comfort").value;
    const travelClass = document.getElementById("travelClass").value;

    if (from.toLowerCase() === to.toLowerCase()) {
        alert("Departure and destination must be different.");
        return;
    }

    if (date < dateInput.min) {
        alert("Please select today or a future date.");
        return;
    }

    currentPassengers = Number(document.getElementById("passengers").value);

    currentJourney = {
        from: from,
        to: to,
        date: date,
        type: type
    };

    const results = services.filter(function(service) {
        return service.type === type &&
            (comfort === "all" || service.comfort === comfort) &&
            (travelClass === "all" || service.travelClass === travelClass);
    });

    displayServices(results);

    document.getElementById("results").scrollIntoView();
});

// Display travel cards
function displayServices(results) {
    const output = document.getElementById("travelResults");
    output.innerHTML = "";

    if (results.length === 0) {
        output.textContent = "No matching services found. Please change your filters.";
        return;
    }

    results.forEach(function(service) {
        const total = service.price * currentPassengers;

        const card = document.createElement("div");
        card.className = "travel-card";

        const image = document.createElement("img");
        image.src = service.image;
        image.alt = service.name;

        const content = document.createElement("div");
        content.className = "card-content";

        const heading = document.createElement("h3");
        heading.textContent = service.name;

        const route = document.createElement("p");
        route.textContent = currentJourney.from + " → " + currentJourney.to;

        const time = document.createElement("p");
        time.textContent = "Departure: " + service.time;

        const duration = document.createElement("p");
        duration.textContent = "Duration: " + service.duration;

        const classLabel = document.createElement("span");
        classLabel.className = "class-label";
        classLabel.textContent = service.comfort + " | " + service.travelClass;

        const fare = document.createElement("p");
        fare.className = "fare";
        fare.textContent = "₹" + total;

        const fareInfo = document.createElement("p");
        fareInfo.textContent = "Total for " + currentPassengers + " passenger(s)";

        const button = document.createElement("button");
        button.className = "book-btn";
        button.textContent = "Book Now";

        button.addEventListener("click", function() {
            bookTicket(service);
        });

        content.append(
            heading,
            route,
            time,
            duration,
            classLabel,
            fare,
            fareInfo,
            button
        );

        card.append(image, content);
        output.appendChild(card);
    });
}

// Start booking
function bookTicket(service) {
    const user = getLoggedUser();

    if (!user) {
        alert("Please login before booking.");
        document.getElementById("account").scrollIntoView();
        return;
    }

    currentService = service;
    currentPrice = service.price * currentPassengers;
    selectedSeats = [];

    document.getElementById("seatSection").hidden = false;

    document.getElementById("selectedService").textContent =
        service.name + " - " + currentJourney.from +
        " to " + currentJourney.to;

    document.getElementById("bookingFare").textContent =
        "Total Fare: ₹" + currentPrice;

    createSeats();

    document.getElementById("passengerDetails").innerHTML = "";
    updateSelectedCount();

    document.getElementById("seatSection").scrollIntoView();
}

// Create seat buttons
function createSeats() {
    const container = document.getElementById("seatContainer");
    container.innerHTML = "";

    for (let i = 1; i <= 20; i++) {
        const button = document.createElement("button");

        button.className = "seat";
        button.textContent = "S" + i;

        button.addEventListener("click", function() {
            selectSeat(i, button);
        });

        container.appendChild(button);
    }
}

// Select or deselect seats
function selectSeat(number, button) {
    if (selectedSeats.includes(number)) {
        selectedSeats = selectedSeats.filter(function(seat) {
            return seat !== number;
        });

        button.classList.remove("selected");
    } else {
        if (selectedSeats.length >= currentPassengers) {
            alert("You can select only " + currentPassengers + " seats.");
            return;
        }

        selectedSeats.push(number);
        button.classList.add("selected");
    }

    updateSelectedCount();
    displayPassengerDetails();
}

// Show selected seat count
function updateSelectedCount() {
    document.getElementById("selectedCount").textContent =
        "Selected Seats: " + selectedSeats.length +
        " / " + currentPassengers;
}

// Passenger details form
function displayPassengerDetails() {
    const container = document.getElementById("passengerDetails");
    container.innerHTML = "";

    selectedSeats.forEach(function(seat, index) {
        const card = document.createElement("div");
        card.className = "passenger-card";

        const heading = document.createElement("h3");
        heading.textContent = "Passenger " + (index + 1) + " - Seat S" + seat;

        const name = document.createElement("input");
        name.type = "text";
        name.placeholder = "Passenger Name";
        name.id = "passName" + seat;
        name.required = true;

        const age = document.createElement("input");
        age.type = "number";
        age.placeholder = "Passenger Age";
        age.id = "passAge" + seat;
        age.min = "1";
        age.max = "120";
        age.required = true;

        card.append(heading, name, age);
        container.appendChild(card);
    });
}

// Confirm booking
function confirmBooking() {
    const user = getLoggedUser();

    if (!user) {
        alert("Please login before confirming your booking.");
        return;
    }

    if (selectedSeats.length !== currentPassengers) {
        alert("Please select " + currentPassengers + " seats.");
        return;
    }

    const passengerList = [];

    for (let seat of selectedSeats) {
        const nameInput = document.getElementById("passName" + seat);
        const ageInput = document.getElementById("passAge" + seat);

        const name = nameInput.value.trim();
        const age = Number(ageInput.value);

        if (!name || !ageInput.value || age < 1 || age > 120) {
            alert("Please enter valid passenger names and ages.");
            return;
        }

        passengerList.push({
            name: name,
            age: age,
            seat: seat
        });
    }

    const booking = {
        id: "TG" + Date.now(),
        email: user.email,
        service: currentService.name,
        type: currentService.type,
        from: currentJourney.from,
        to: currentJourney.to,
        date: currentJourney.date,
        travelClass: currentService.travelClass,
        comfort: currentService.comfort,
        passengers: passengerList,
        total: currentPrice,
        bookingDate: new Date().toLocaleDateString()
    };

    let bookings = getBookings();
    bookings.push(booking);

    localStorage.setItem("travelBookings", JSON.stringify(bookings));

    alert(
        "Booking Confirmed!\n\n" +
        "Booking ID: " + booking.id + "\n" +
        "Service: " + booking.service + "\n" +
        "Route: " + booking.from + " to " + booking.to + "\n" +
        "Seats: " + selectedSeats.join(", ") + "\n" +
        "Total Fare: ₹" + currentPrice
    );

    selectedSeats = [];
    document.getElementById("seatSection").hidden = true;

    displayBookingHistory();
    document.getElementById("history").scrollIntoView();
}

// Display booking history
function displayBookingHistory() {
    const container = document.getElementById("bookingHistory");
    const user = getLoggedUser();

    container.innerHTML = "";

    if (!user) {
        container.textContent = "Please log in to view your bookings.";
        return;
    }

    const bookings = getBookings().filter(function(booking) {
        return booking.email === user.email;
    });

    if (bookings.length === 0) {
        container.textContent = "You have no bookings yet.";
        return;
    }

    bookings.slice().reverse().forEach(function(booking) {
        const card = document.createElement("div");
        card.className = "history-card";

        const details = [
            "Booking ID: " + booking.id,
            "Service: " + booking.service,
            "Travel Type: " + booking.type.toUpperCase(),
            "Route: " + booking.from + " → " + booking.to,
            "Travel Date: " + booking.date,
            "Class: " + booking.travelClass,
            "Seats: " + booking.passengers.map(p => p.seat).join(", "),
            "Passenger Names: " + booking.passengers.map(p => p.name).join(", "),
            "Total Fare: ₹" + booking.total,
            "Booked On: " + booking.bookingDate
        ];

        details.forEach(function(item) {
            const p = document.createElement("p");
            p.textContent = item;
            card.appendChild(p);
        });

        container.appendChild(card);
    });
}

// Initial page setup
updateClassOptions();
updateUserStatus();
