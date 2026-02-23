// ============================================================
// BASE CLASSES (OOP with Inheritance)
// ============================================================

// "Person" class that stores identity info.
// Will be extended by "Staff" class.
class Person {
  constructor(firstName, lastName, email, photo) {
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.photo = photo;
  }
}

// Staff extends Person, to have firstName, lastName, email, photo
// PLUS some extra fields specific to being at work.
class Staff extends Person {
  constructor(firstName, lastName, email, photo, status = "In") {
    super(firstName, lastName, email, photo);
    this.status = status;                     // "In" or "Out"
    this.outTime = "";                        // When did they leave
    this.durationMinutes = 0;                 // How long will they be out
    this.expectedReturn = "";                 // Calculate return time
  }
}




// ============================================================
// STAFF API CALL FUNCTION
// ============================================================

// Fetch 5 random staff members from randomuser.me
// Then wrap each into our Staff class.
function staffUserGet(callback) {
  $.getJSON("https://randomuser.me/api/?results=5", (data) => {
    const staffArray = data.results.map(user => 
      new Staff(
        capitalize(user.name.first),
        capitalize(user.name.last),
        user.email,
        user.picture.thumbnail
      )
    );
    callback(staffArray);
  });
}

// Capitalize first letter of a name
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}



// ============================================================
// STAFF DASHBOARD (Table 1)
// ============================================================
class StaffDashboard {
  constructor(tableBodySelector, btnOutSelector, btnInSelector) {
    // Store references to table body and buttons
    this.$tableBody = $(tableBodySelector);
    this.$btnOut = $(btnOutSelector);
    this.$btnIn = $(btnInSelector);

    this.staffMembers = [];      // array of Staff objects
    this.selectedIndex = null;   // which row is currently selected
    this.lateNotificationsShown = new Set();  // track who already triggered a toast

    // Bind methods so "this" works correctly inside callbacks
    this.handleRowClick = this.handleRowClick.bind(this);
    this.handleOutClick = this.handleOutClick.bind(this);
    this.handleInClick = this.handleInClick.bind(this);
    this.checkLateStaff = this.checkLateStaff.bind(this);

    // Check for late staff every minute
    setInterval(this.checkLateStaff, 60000);
  }

  // Load staff from API and show in the table
  loadStaff() {
    staffUserGet((staffArray) => {
      this.staffMembers = staffArray;
      this.renderTable();
      this.attachRowClickHandlers();
      this.attachButtonHandlers();
      console.log("Staff loaded:", this.staffMembers); // Debug check
    });
  }

  // Build the staff table rows dynamically
  renderTable() {
    this.$tableBody.empty();
    this.staffMembers.forEach((staff, index) => {
      const outTimeFormatted = staff.outTime ? new Date(staff.outTime).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : '';
      const expectedReturnFormatted = staff.expectedReturn ? new Date(staff.expectedReturn).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : '';
      const durationFormatted = this.formatDuration(staff.durationMinutes || 0);

      const row = `
        <tr data-index="${index}">
          <td><img src="${staff.photo}" alt="${staff.firstName} ${staff.lastName}" class="staff-photo"></td>
          <td>${staff.firstName}</td>
          <td>${staff.lastName}</td>
          <td>${staff.email}</td>
          <td class="status">${staff.status}</td>
          <td class="out-time">${outTimeFormatted}</td>
          <td class="duration">${durationFormatted}</td>
          <td class="expected-return">${expectedReturnFormatted}</td>
        </tr>
      `;
      this.$tableBody.append(row);
    });
  }

  
  // Attach click event for selecting staff rows
  attachRowClickHandlers() {
  // Remove old handlers first, then attach (prevents duplicates)
    this.$tableBody.off("click", "tr", this.handleRowClick);
    this.$tableBody.on("click", "tr", this.handleRowClick);
  }

  // Handle clicking a staff row → highlight selection
  handleRowClick(event) {
    const $clickedRow = $(event.currentTarget);
    const index = parseInt($clickedRow.data("index"));

    // If already selected, deselect. Otherwise, select new row.
    if (this.selectedIndex === index) {
      this.selectedIndex = null;
      $clickedRow.removeClass("row-selected");
    } else {
      this.$tableBody.find("tr").removeClass("row-selected");
      this.selectedIndex = index;
      $clickedRow.addClass("row-selected");
    }
  }

  // Attach button click events for "Out" and "In"
  attachButtonHandlers() {
    this.$btnOut.off("click").on("click", this.handleOutClick);
    this.$btnIn.off("click").on("click", this.handleInClick);
  }

  // Mark staff "Out" with a duration (in minutes)
  handleOutClick() {
    if (this.selectedIndex === null) {
      alert("Please select a staff member first.");
      return;
    }
    const staff = this.staffMembers[this.selectedIndex];
    if (staff.status === "Out") {
      alert(`${staff.firstName} ${staff.lastName} is already out.`);
      return;
    }

    // Ask user how many minutes they’ll be gone
    let minutes = prompt(`Enter absence length for ${staff.firstName} ${staff.lastName} (in minutes):`);
    if (minutes === null) return;
    minutes = parseInt(minutes);
    if (isNaN(minutes) || minutes <= 0) {
      alert("Please enter a valid number of minutes.");
      return;
    }
    
    // Save status + time
    const now = new Date();
    staff.outTime = now.toISOString();
    staff.durationMinutes = minutes;
    staff.status = "Out";
    const returnTime = new Date(now.getTime() + minutes * 60000);
    staff.expectedReturn = returnTime.toISOString();

    this.updateRow(this.selectedIndex);
  }

  // Mark staff "In" again → reset fields + remove toast
  handleInClick() {
    if (this.selectedIndex === null) {
      alert("Please select a staff member first.");
      return;
    }
    const staff = this.staffMembers[this.selectedIndex];
    if (staff.status === "In") {
      alert(`${staff.firstName} ${staff.lastName} is already in.`);
      return;
    }
    
    // Reset status
    staff.outTime = "";
    staff.durationMinutes = 0;
    staff.expectedReturn = "";
    staff.status = "In";

    // Remove any late notifications for this person
    this.lateNotificationsShown.delete(staff.firstName + staff.lastName);

    this.updateRow(this.selectedIndex);
    this.removeToast(staff);
  }

  // Update one row after changes (instead of re-rendering whole table)
  updateRow(index) {
    const staff = this.staffMembers[index];
    const $row = this.$tableBody.find(`tr[data-index='${index}']`);

    $row.find(".status").text(staff.status);
    $row.find(".out-time").text(staff.outTime ? new Date(staff.outTime).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : "");
    $row.find(".duration").text(this.formatDuration(staff.durationMinutes || 0));
    $row.find(".expected-return").text(staff.expectedReturn ? new Date(staff.expectedReturn).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : "");
  }

  // Format duration into "x hr y min"
  formatDuration(minutes) {
    if (minutes < 60) return `${minutes} min`;
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins === 0 ? `${hrs} hr` : `${hrs} hr ${mins} min`;
  }

  // Check if staff is late, every minute
  checkLateStaff() {
    const now = new Date();
    this.staffMembers.forEach(staff => {
      if (staff.status === "Out" && staff.expectedReturn) {
        const expected = new Date(staff.expectedReturn);
        if (now > expected) {
          const key = staff.firstName + staff.lastName;
          if (!this.lateNotificationsShown.has(key)) {
            this.staffMemberIsLate(staff);
            this.lateNotificationsShown.add(key);
          }
        }
      }
    });
  }

  // Create a toast for a late staff member
  staffMemberIsLate(staff) {
    const toastId = `toast-${staff.firstName}-${staff.lastName}`.replace(/\s+/g, "");
    const toastHtml = `
      <div id="${toastId}" class="toast show" role="alert" style="min-width: 300px; background-color: #dc3545; color: white; margin-bottom: 10px; border-radius: 8px; padding: 10px;">
        <div class="d-flex align-items-center">
          <img src="${staff.photo}" alt="${staff.firstName} ${staff.lastName}" style="height:40px; width:40px; border-radius:50%; margin-right:10px;">
          <div>
            <strong>${staff.firstName} ${staff.lastName}</strong><br>
            <small class="late-duration">Late by ${this.formatDurationLate(staff)}</small>
          </div>
          <button type="button" class="btn-close btn-close-white ms-auto" aria-label="Close"></button>
        </div>
      </div>
    `;
    $("#toastContainer").append(toastHtml);

    // Allow user to close toast manually
    $(`#${toastId} button.btn-close`).on("click", () => {
      $(`#${toastId}`).remove();
      this.lateNotificationsShown.delete(staff.firstName + staff.lastName);
    });

    // Update "Late by X" every minute
    setInterval(() => {
      const $toast = $(`#${toastId}`);
      if ($toast.length) {
        $toast.find(".late-duration").text(`Late by ${this.formatDurationLate(staff)}`);
      }
    }, 60000);
  }
  
  // Calculate "late by X hr Y min"
  formatDurationLate(staff) {
  const now = new Date();
  const expected = new Date(staff.expectedReturn);
  let diffMs = now - expected;

  if (diffMs <= 0) return '0h 0 min';

  const diffMins = Math.ceil(diffMs / 60000); // round up, so it doesn't undercount
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;

  return `${hrs}h ${mins} min`;
}

  // Remove toast manually (used when marking "In")
  removeToast(staff) {
    const toastId = `toast-${staff.firstName}-${staff.lastName}`.replace(/\s+/g, "");
    $(`#${toastId}`).remove();
  }
}



// ============================================================
//DELIVERY DASHBOARD (Table 2)
// ============================================================
class DeliveryDashboard {
  constructor(tableBodySelector, btnAddSelector, btnClearSelector) {
    this.$tableBody = $(tableBodySelector);
    this.$btnAdd = $(btnAddSelector);
    this.$btnClear = $(btnClearSelector);
    this.deliveries = [];             // list of delivery objects
    this.selectedIndex = null;        // track selected row
    this.lateNotificationsShown = new Set();

    // Bind methods
    this.handleRowClick = this.handleRowClick.bind(this);
    this.addDelivery = this.addDelivery.bind(this);
    this.clearDelivery = this.clearDelivery.bind(this);
    this.checkLateDeliveries = this.checkLateDeliveries.bind(this);

    // Attach button handlers
    this.$btnAdd.on('click', this.addDelivery);
    this.$btnClear.on('click', this.clearDelivery);

    // Check for late deliveries every minute
    setInterval(this.checkLateDeliveries, 60000);
  }

  // Quick validation: make sure all fields are filled
  validateDelivery(data) {
    if (!data.vehicle || !data.firstName || !data.lastName || !data.phone || !data.address || !data.returnTime) {
      alert("All fields are required!");
      return false;
    }
    return true;
  }

  // Add delivery to the list + render
  addDelivery() {
    const data = {
      vehicle: $('#vehicle').val(),
      firstName: $('#firstName').val().trim(),
      lastName: $('#lastName').val().trim(),
      phone: $('#phone').val().trim(),
      address: $('#address').val().trim(),
      returnTime: $('#returnTime').val()
    };

    if (!this.validateDelivery(data)) return;

    // Convert entered HH:MM into full ISO string (with today’s date)
    const delivery = {
      ...data,
      returnTimeISO: this.convertToTodayISO(data.returnTime)
    };

    this.deliveries.push(delivery);
    this.renderTable();
    $('#deliveryForm')[0].reset(); // clear form after adding
  }

  // Convert just "HH:MM" into a Date object for today
  convertToTodayISO(timeStr) {
    const now = new Date();
    const [hh, mm] = timeStr.split(':');
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm);
    return date.toISOString();
  }

  // Render the delivery board table
  renderTable() {
  this.$tableBody.empty();

  this.deliveries.forEach((d, index) => {
    // Bootstrap Icon
    const vehicleIcon = d.vehicle === "Car"
      ? '<i class="bi bi-car-front-fill"></i>'
      : '<i class="bi bi-bicycle"></i>';

    const row = `
      <tr data-index="${index}">
        <td>${vehicleIcon}</td>
        <td>${d.firstName}</td>
        <td>${d.lastName}</td>
        <td>${d.phone}</td>
        <td>${d.address}</td>
        <td>${d.returnTime}</td>
      </tr>
    `;

    this.$tableBody.append(row);
  });

    // Reset + attach click handler
  this.$tableBody.off('click', 'tr', this.handleRowClick);
  this.$tableBody.on('click', 'tr', this.handleRowClick);
  }
  
  // Highlight selected row
  handleRowClick(event) {
    const $row = $(event.currentTarget);
    this.$tableBody.find('tr').removeClass('row-selected');
    this.selectedIndex = parseInt($row.data('index'));
    $row.addClass('row-selected');
  }
  
  // Remove a delivery (and its toast if shown)
  clearDelivery() {
  if (this.selectedIndex === null) {
    alert("Select a delivery to clear.");
    return;
  }
  if (!confirm("Are you sure you want to remove this delivery driver?")) return;

  const delivery = this.deliveries[this.selectedIndex];

  // Remove from array
  this.deliveries.splice(this.selectedIndex, 1);

  // Remove toast
  const toastId = `toast-${delivery.firstName}-${delivery.lastName}`;
  $(`#${toastId}`).remove();

  // Reset late notification tracking
  this.lateNotificationsShown.delete(delivery.firstName + delivery.lastName);

  this.selectedIndex = null;
  this.renderTable();
}

  // Check every minute if any delivery is late
  checkLateDeliveries() {
    const now = new Date();
    this.deliveries.forEach(d => {
      const returnTime = new Date(d.returnTimeISO);
      if (now > returnTime) {
        const key = d.firstName + d.lastName;
        if (!this.lateNotificationsShown.has(key)) {
          this.deliveryDriverIsLate(d);
          this.lateNotificationsShown.add(key);
        }
      }
    });
  }

  // Create toast for late driver
  deliveryDriverIsLate(driver) {
    const toastId = `toast-${driver.firstName}-${driver.lastName}`;
    const toastHtml = `
      <div id="${toastId}" class="toast show" role="alert" style="min-width: 300px; background-color: #dc3545; color: white; margin-bottom: 10px; border-radius: 8px; padding: 10px;">
        <div class="d-flex">
          <div class="toast-body">
            <strong>${driver.firstName} ${driver.lastName}</strong><br>
            Phone: ${driver.phone}<br>
            Address: ${driver.address}<br>
            Return was: ${driver.returnTime}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>`;
    $('#toastContainer').append(toastHtml);
  }
}




// ============================================================
// FOOTER CLOCK
// ============================================================
// Show live digital clock in footer
function digitalClock() {
  const now = new Date();

  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];

  const dayName = weekdays[now.getDay()];
  const monthName = months[now.getMonth()];
  const day = String(now.getDate()).padStart(2, '0');
  const year = now.getFullYear();

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  const formattedTime = `${dayName}, ${day} ${monthName} ${year} ${hours}:${minutes}:${seconds}`;

  document.getElementById('digitalClock').textContent = formattedTime;
}




// ============================================================
// INITIALIZE DASHBOARDS
// ============================================================
$(document).ready(() => {
  // Staff table
  const dashboard = new StaffDashboard('#staffTableBody', '#btnOut', '#btnIn');
  dashboard.loadStaff();   // ✅ updated function name

  // Delivery table
  const deliveryDashboard = new DeliveryDashboard(
    '#deliveryTableBody',
    '#addDeliveryBtn',
    '#clearDeliveryBtn'
  );

  // Start footer clock
  setInterval(digitalClock, 1000);
  digitalClock();
});