
    // Staff database
    const staffMembers = [
      "Prof. Johnson", 
      "Dr. Smith", 
      "Dr. Williams", 
      "Prof. Brown", 
      "Dr. Davis", 
      "Prof. Miller",
      "Dr. Wilson",
      "Prof. Moore",
      "Dr. Taylor",
      "Prof. Anderson"
    ];
    
    // Page navigation functions
    function showPage(pageId) {
      document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
      });
      document.getElementById(pageId).classList.add('active');
    }

    function showMessage(elementId, message, type) {
      const messageElement = document.getElementById(elementId);
      messageElement.textContent = message;
      messageElement.className = `message ${type}`;
      messageElement.style.display = 'block';
      
      // Hide message after 5 seconds
      setTimeout(() => {
        messageElement.style.display = 'none';
      }, 5000);
    }

    // Login functionality
    document.getElementById('loginForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const username = document.getElementById('loginUsername').value;
      const password = document.getElementById('loginPassword').value;
      
      // Simple validation (in a real app, you would verify against a database)
      if (username && password) {
        // For demo purposes, any non-empty credentials will work
        showPage('timetablePage');
      } else {
        showMessage('loginMessage', 'Please enter both username and password', 'error');
      }
    });

    // Signup functionality
    document.getElementById('signupForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const name = document.getElementById('signupName').value;
      const email = document.getElementById('signupEmail').value;
      const username = document.getElementById('signupUsername').value;
      const password = document.getElementById('signupPassword').value;
      const confirmPassword = document.getElementById('signupConfirmPassword').value;
      
      if (password !== confirmPassword) {
        showMessage('signupMessage', 'Passwords do not match', 'error');
        return;
      }
      
      // For demo purposes, we'll just show a success message
      showMessage('signupMessage', 'Account created successfully! You can now login.', 'success');
      
      // Clear form
      document.getElementById('signupForm').reset();
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        showPage('loginPage');
      }, 2000);
    });

    // Forgot password functionality
    document.getElementById('forgotForm').addEventListener('submit', function(e) {
      e.preventDefault();
      const email = document.getElementById('forgotEmail').value;
      
      // For demo purposes, we'll just show a success message
      showMessage('forgotMessage', 'Password reset instructions have been sent to your email.', 'success');
      
      // Clear form
      document.getElementById('forgotForm').reset();
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        showPage('loginPage');
      }, 3000);
    });

    // Logout functionality
    function logout() {
      showPage('loginPage');
      document.getElementById('loginForm').reset();
    }

    // Timetable data structure
    let timetableData = {};
    let currentEditCell = null;
    let uploadedSubjects = [];
    let uploadedRooms = [];

    // Process uploaded Excel file
    function processExcelFile(file) {
      const reader = new FileReader();
      
      reader.onload = function(e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Get first worksheet
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        // Extract subjects and rooms
        uploadedSubjects = [];
        uploadedRooms = [];
        
        jsonData.forEach(row => {
          if (row.length >= 2) {
            uploadedSubjects.push(row[0]);
            uploadedRooms.push(row[1]);
          } else if (row.length === 1) {
            uploadedSubjects.push(row[0]);
            uploadedRooms.push("Room " + (101 + Math.floor(Math.random() * 10)));
          }
        });
        
        // Remove header if exists
        if (uploadedSubjects.length > 0 && isNaN(uploadedSubjects[0])) {
          if (uploadedSubjects[0].toLowerCase().includes('subject') || 
              uploadedSubjects[0].toLowerCase().includes('room')) {
            uploadedSubjects.shift();
            if (uploadedRooms.length > 0) uploadedRooms.shift();
          }
        }
        
        if (uploadedSubjects.length === 0) {
          alert('No valid data found in the Excel file. Using sample data instead.');
          // Use sample data if no valid data found
          uploadedSubjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Geography', 'Economics', 'Programming'];
          uploadedRooms = ['Room 101', 'Room 102', 'Room 103', 'Room 104', 'Room 105'];
        }
        
        // Generate timetable with uploaded data
        generateTimetable();
      };
      
      reader.onerror = function() {
        alert('Error reading file. Using sample data instead.');
        // Use sample data if error occurs
        uploadedSubjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Geography', 'Economics', 'Programming'];
        uploadedRooms = ['Room 101', 'Room 102', 'Room 103', 'Room 104', 'Room 105'];
        generateTimetable();
      };
      
      reader.readAsArrayBuffer(file);
    }

    // Timetable functionality
    document.getElementById('generateBtn').addEventListener('click', function() {
      const fileInput = document.getElementById('fileInput');
      if (!fileInput.files.length) {
        alert('Please upload an Excel file first.');
        return;
      }
      
      // Process the uploaded file
      processExcelFile(fileInput.files[0]);
    });

    function generateTimetable() {
      const timetableElement = document.getElementById('timetable');
      
      // Define time slots with lunch break from 12:10 to 1:00 PM
      const timeSlots = [
        '9:10-10:10AM', '10:10-11:10AM', '11:10-12:10PM', 
        'LUNCH BREAK', '1:00-2:00PM', '2:00-3:00PM', 
        '3:00-4:00PM', '4:00-5:00PM'
      ];
      
      const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      const labRooms = ['Lab A', 'Lab B', 'Computer Lab'];
      const specialRooms = ['Conference Room', 'Auditorium'];
      
      // Initialize timetable data
      timetableData = {};
      
      // Assign one room per day from the uploaded rooms
      const dayRooms = {};
      days.forEach(day => {
        // Use uploaded rooms if available, otherwise use default
        if (uploadedRooms.length > 0) {
          // 70% chance for regular room, 20% for lab, 10% for special room
          const rand = Math.random();
          if (rand < 0.7) {
            dayRooms[day] = uploadedRooms[Math.floor(Math.random() * uploadedRooms.length)];
          } else if (rand < 0.9) {
            dayRooms[day] = labRooms[Math.floor(Math.random() * labRooms.length)];
          } else {
            dayRooms[day] = specialRooms[Math.floor(Math.random() * specialRooms.length)];
          }
        } else {
          dayRooms[day] = "Room " + (101 + Math.floor(Math.random() * 10));
        }
      });
      
      let html = '<table>';
      
      // Create header row
      html += '<tr><th>DAY/TIME</th>';
      timeSlots.forEach(slot => {
        html += `<th class="time-header">${slot}</th>`;
      });
      html += '</tr>';
      
      // Create rows for each day
      days.forEach(day => {
        // Initialize day in timetableData
        timetableData[day] = {};
        
        html += `<tr><td><strong>${day}</strong></td>`;
        
        timeSlots.forEach(slot => {
          if (slot === 'LUNCH BREAK') {
            html += '<td class="lunch-break">LUNCH BREAK</td>';
            timetableData[day][slot] = { 
              subject: 'LUNCH BREAK', 
              room: '',
              staff: '',
              originalStaff: '',
              isAbsent: false
            };
          } else {
            // Use uploaded subjects if available
            const randomSubject = uploadedSubjects.length > 0 
              ? uploadedSubjects[Math.floor(Math.random() * uploadedSubjects.length)]
              : 'Subject ' + (1 + Math.floor(Math.random() * 8));
            
            const randomStaff = staffMembers[Math.floor(Math.random() * staffMembers.length)];
            // Use the assigned room for this day
            const room = dayRooms[day];
            
            html += `<td class="editable-cell" data-day="${day}" data-time="${slot}">
                      <div class="subject-cell">${randomSubject}</div>
                      <div class="room-cell">${room}</div>
                      <div class="staff-cell" style="font-size: 12px; color: #666;">${randomStaff}</div>
                    </td>`;
            
            // Store in timetableData
            timetableData[day][slot] = { 
              subject: randomSubject, 
              room: room, 
              staff: randomStaff,
              originalStaff: randomStaff,
              isAbsent: false
            };
          }
        });
        
        html += '</tr>';
      });
      
      html += '</table>';
      timetableElement.innerHTML = html;
      
      // Add event listeners to all editable cells
      document.querySelectorAll('.editable-cell').forEach(cell => {
        cell.addEventListener('click', function() {
          openEditPanel(this);
        });
      });
      
      // Enable download buttons
      document.getElementById('downloadJsonBtn').onclick = downloadJson;
      document.getElementById('downloadPdfBtn').onclick = downloadPdf;
    }

    // Open edit panel
    function openEditPanel(cell) {
      const day = cell.dataset.day;
      const time = cell.dataset.time;
      const cellData = timetableData[day][time];
      
      // Set current editing cell
      currentEditCell = cell;
      
      // Update panel information
      document.getElementById('cellInfo').innerHTML = `
        Day: ${day}<br>
        Time: ${time}
      `;
      
      document.getElementById('editSubject').value = cellData.subject;
      document.getElementById('editRoom').value = cellData.room;
      document.getElementById('currentStaff').textContent = cellData.staff;
      document.getElementById('staffAbsent').checked = cellData.isAbsent;
      
      // Toggle alternative staff section
      toggleAlternativeStaffSection();
      
      // Populate staff options
      const staffOptions = document.getElementById('staffOptions');
      staffOptions.innerHTML = '';
      
      staffMembers.forEach(staff => {
        const option = document.createElement('div');
        option.className = 'staff-option';
        option.textContent = staff;
        if (staff === cellData.staff) {
          option.innerHTML += ' <span style="color:#4CAF50">(Current)</span>';
        }
        option.addEventListener('click', function() {
          document.getElementById('currentStaff').textContent = staff;
        });
        staffOptions.appendChild(option);
      });
      
      // Show panel and overlay
      document.getElementById('editPanel').style.display = 'block';
      document.getElementById('editOverlay').style.display = 'block';
    }
    
    // Close edit panel
    function closeEditPanel() {
      document.getElementById('editPanel').style.display = 'none';
      document.getElementById('editOverlay').style.display = 'none';
      currentEditCell = null;
    }
    
    // Toggle alternative staff section based on absent checkbox
    document.getElementById('staffAbsent').addEventListener('change', toggleAlternativeStaffSection);
    
    function toggleAlternativeStaffSection() {
      const isAbsent = document.getElementById('staffAbsent').checked;
      document.getElementById('alternativeStaffSection').style.display = isAbsent ? 'block' : 'none';
    }
    
    // Save changes from edit panel
    function saveCellChanges() {
      if (!currentEditCell) return;
      
      const day = currentEditCell.dataset.day;
      const time = currentEditCell.dataset.time;
      const newSubject = document.getElementById('editSubject').value;
      const newRoom = document.getElementById('editRoom').value;
      const isAbsent = document.getElementById('staffAbsent').checked;
      const newStaff = document.getElementById('currentStaff').textContent;
      
      // Update timetable data
      timetableData[day][time].subject = newSubject;
      timetableData[day][time].room = newRoom;
      timetableData[day][time].isAbsent = isAbsent;
      timetableData[day][time].staff = newStaff;
      
      // Update cell display
      const subjectElement = currentEditCell.querySelector('.subject-cell');
      const roomElement = currentEditCell.querySelector('.room-cell');
      const staffElement = currentEditCell.querySelector('.staff-cell');
      
      subjectElement.textContent = newSubject;
      roomElement.textContent = newRoom;
      staffElement.textContent = newStaff;
      
      // Highlight if staff is absent
      if (isAbsent) {
        staffElement.style.color = '#e74c3c';
        staffElement.innerHTML = newStaff + ' <span style="font-size:10px">(SUBSTITUTE)</span>';
      } else {
        staffElement.style.color = '#666';
        staffElement.textContent = newStaff;
      }
      
      closeEditPanel();
    }

    // Download as JSON
    function downloadJson() {
      const data = [];
      
      for (const day in timetableData) {
        for (const time in timetableData[day]) {
          const item = timetableData[day][time];
          data.push({
            day: day,
            time: time,
            subject: item.subject,
            room: item.room,
            staff: item.staff,
            isAbsent: item.isAbsent
          });
        }
      }
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'timetable.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    // Download as PDF
    function downloadPdf() {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      
      // Add title
      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text('Smart Timetable', 145, 15, { align: 'center' });
      
      // Add generation date
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 145, 22, { align: 'center' });
      
      // Prepare data for the table
      const timeSlots = [
        '9:10-10:10AM', '10:10-11:10AM', '11:10-12:10PM', 
        'LUNCH BREAK', '1:00-2:00PM', '2:00-3:00PM', 
        '3:00-4:00PM', '4:00-5:00PM'
      ];
      
      const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      
      // Create table data
      const tableData = [];
      
      // Add rows for each day
      days.forEach(day => {
        const row = [day];
        
        timeSlots.forEach(slot => {
          const item = timetableData[day][slot];
          if (item.subject === 'LUNCH BREAK') {
            row.push('LUNCH BREAK');
          } else {
            let cellContent = `${item.subject}\n${item.room}`;
            if (item.isAbsent) {
              cellContent += `\n${item.staff} (SUBSTITUTE)`;
            } else {
              cellContent += `\n${item.staff}`;
            }
            row.push(cellContent);
          }
        });
        
        tableData.push(row);
      });
      
      // Generate the PDF table
      doc.autoTable({
        head: [['DAY/TIME', ...timeSlots]],
        body: tableData,
        startY: 30,
        theme: 'grid',
        styles: {
          fontSize: 9,
          cellPadding: 3,
          valign: 'middle',
          halign: 'center'
        },
        headStyles: {
          fillColor: [76, 175, 80],
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [240, 240, 240]
        },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 20 }
        },
        didDrawPage: function(data) {
          // Add page number
          doc.setFontSize(10);
          doc.setTextColor(100, 100, 100);
          doc.text(`Page ${data.pageNumber}`, doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 10, { align: 'center' });
        }
      });
      
      // Save the PDF
      doc.save('timetable.pdf');
    }

    // Initialize the page
    showPage('loginPage');
  