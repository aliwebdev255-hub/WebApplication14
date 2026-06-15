$(document).ready(function () {
    const todayStr = new Date().toISOString().split('T')[0];
    $("#DateOfBirth").attr("max", todayStr);

    loadEmployees();
    loadRoles();

    // CNIC formatting
    $(document).on('input', 'input[id*="CNIC"]', function () {
        var input = this;
        var cursor = input.selectionStart;
        var val = $(input).val().replace(/\D/g, '').substring(0, 13);
        var fmt = '';

        if (val.length > 5 && val.length <= 12) {
            fmt = val.slice(0, 5) + '-' + val.slice(5);
        } else if (val.length > 12) {
            fmt = val.slice(0, 5) + '-' + val.slice(5, 12) + '-' + val.slice(12, 13);
        } else {
            fmt = val;
        }

        $(input).val(fmt);
        try { input.setSelectionRange(cursor, cursor); } catch (e) { }
    });

    // Phone formatting
    $(document).on("input", "#PhoneNo", function () {
        let value = this.value.replace(/[^0-9]/g, '');
        if (value.startsWith("92")) value = value.substring(2);
        if (value.startsWith("0")) value = value.substring(1);
        if (value.length > 0 && value[0] !== "3") value = "3" + value.replace(/^3*/, '');
        value = value.slice(0, 10);
        this.value = "+92" + value;
    });

    // Academic modal close on backdrop click
    $(document).on('click', '#academicModal', function (e) {
        if (e.target === this) {
            closeAcademicModal();
        }
    });

    // Close on Escape key for both modals
    $(document).on('keydown', function (e) {
        if (e.key === "Escape") {
            if ($("#employeeModal").hasClass("active")) {
                closeEmployeeModal();
            }
            if ($("#academicModal").hasClass("active")) {
                closeAcademicModal();
            }
        }
    });
});

// ========== REAL-TIME SANITIZATION FUNCTION ==========
function sanitizeName(input) {
    input.value = input.value.replace(/[^a-zA-Z\s.\-]/g, '');
}

// ========== EMPLOYEE MODAL FUNCTIONS ==========

function openEmployeeModal() {
    clearForm();
    $("#modalTitle").text("REGISTER EMPLOYEE");
    $("#btnSave").text("Save Employee");
    $("#employeeModal").addClass("active");
    $("body").css("overflow", "hidden");
}

function openEditModal() {
    $("#modalTitle").text("EDIT EMPLOYEE");
    $("#btnSave").text("Update Profile Details");
    $("#employeeModal").addClass("active");
    $("body").css("overflow", "hidden");
}

function closeEmployeeModal() {
    $("#employeeModal").removeClass("active");
    $("body").css("overflow", "");
    clearForm();
}

// Close on backdrop click
$(document).on('click', '#employeeModal', function (e) {
    if (e.target === this) {
        closeEmployeeModal();
    }
});

// ========== EMPLOYEE IMAGE HANDLING ==========

function handleFileSelect(input) {
    // Employee Image ke liye
    if (input.id === 'EmployeeImage') {
        handleEmployeeImage(input);
        return;
    }

    // Document table ke liye (purana code)
    if (input.files && input.files[0]) {
        var file = input.files[0];
        $("#fileDisplayName").val(file.name);
        $("#selectedFileName").text(file.name);
        $("#selectedFileDisplay").show();
        addDocumentToTable(file.name);
    }
}

function handleEmployeeImage(input) {
    if (input.files && input.files[0]) {
        var file = input.files[0];

        // Show file name
        $("#fileDisplayName").val(file.name);
        $("#selectedFileName").text(file.name);
        $("#selectedFileDisplay").show();

        // Show image preview
        var reader = new FileReader();
        reader.onload = function (e) {
            $("#imgPreview").attr('src', e.target.result).show();
        };
        reader.readAsDataURL(file);
    }
}

function clearEmployeeImage() {
    $("#EmployeeImage").val('');
    $("#fileDisplayName").val('');
    $("#selectedFileDisplay").hide();
    $("#imgPreview").attr('src', '').hide();
    $("#image").val('');
}

function setEmployeeImage(imagePath) {
    if (imagePath && imagePath !== '') {
        $("#imgPreview").attr('src', imagePath).show();
        // imagePath may be a data URI (base64) or a regular file path
        var displayName = imagePath.startsWith('data:')
            ? 'Current Photo'
            : imagePath.split('/').pop();
        $("#fileDisplayName").val(displayName);
        $("#selectedFileDisplay").show();
        $("#image").val(imagePath);
    }
}

// ========== FILE HANDLING (Document Table) ==========

function clearFile() {
    $("#fileDisplayName").val('');
    $("#selectedFileDisplay").hide();
}

var attachedDocuments = [];

function addDocumentToTable(fileName) {
    var now = new Date();
    var dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    var createdBy = "Current User";

    var doc = {
        id: Date.now(),
        name: fileName,
        date: dateStr,
        createdBy: createdBy
    };
    attachedDocuments.push(doc);
    renderDocumentTable();
}

function removeDocument(id) {
    attachedDocuments = attachedDocuments.filter(d => d.id !== id);
    renderDocumentTable();
}

function renderDocumentTable() {
    var tbody = $("#documentTableBody");
    tbody.empty();

    if (attachedDocuments.length === 0) {
        tbody.append('<tr id="emptyRow"><td colspan="4" style="text-align: center; color: #8c959f; padding: 20px;">No documents attached</td></tr>');
        return;
    }

    attachedDocuments.forEach(function (doc) {
        var row = `
            <tr>
                <td>${doc.name}</td>
                <td>${doc.date}</td>
                <td>${doc.createdBy}</td>
                <td><a href="#" class="text-danger" style="text-decoration: none; font-weight: 600;" onclick="removeDocument(${doc.id}); return false;">Delete</a></td>
            </tr>
        `;
        tbody.append(row);
    });
}

// ========== SAVE EMPLOYEE ==========

function saveEmployee() {
    if (!validateForm())
        return;

    var empId = parseInt($("#EmployeeId").val()) || 0;

    console.log("Saving EmployeeId:", empId);

    // ✅ FormData use karo
    var formData = new FormData();

    formData.append("EmployeeId", empId);
    formData.append("EmployeeName", $("#EmployeeName").val());
    formData.append("FatherName", $("#FatherName").val());
    formData.append("CNIC", $("#CNIC").val());
    formData.append("DateOfBirth", $("#DateOfBirth").val());
    formData.append("Gender", $("#Gender").val());
    formData.append("PhoneNo", $("#PhoneNo").val());
    formData.append("RoleId", parseInt($("#RoleId").val()) || 0);
    formData.append("SmsStatus", $("#SmsStatus").is(":checked") ? "Yes" : "No");

    // ✅ Hidden image path (existing)
    formData.append("image", $("#image").val());

    // ✅ File upload
    var fileInput = document.getElementById('EmployeeImage');
    if (fileInput.files.length > 0) {
        formData.append("EmployeeImage", fileInput.files[0]);
    }

    $.ajax({
        url: '/Employee/SaveEmployee',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            console.log("Response:", res);

            if (res.success) {
                loadEmployees();
                closeEmployeeModal();

                if (empId > 0)
                    showToast("Employee updated successfully!", "primary");
                else
                    showToast("Employee saved successfully!", "success");
            }
            else {
                showToast(res.message || "Save failed", "danger");
            }
        },
        error: function (xhr) {
            console.log(xhr.responseText);
            showToast("Server error occurred", "danger");
        }
    });
}

// ========== VALIDATION ==========

function validateForm() {
    let isValid = true;
    $(".text-danger-custom").text("");

    let name = $("#EmployeeName").val().trim();
    let father = $("#FatherName").val().trim();
    let cnic = $("#CNIC").val().trim();
    let phone = $("#PhoneNo").val().trim();
    let dob = $("#DateOfBirth").val();
    let gender = $("#Gender").val();
    let jobId = parseInt($("#RoleId").val()) || 0;

    const namePattern = /^[a-zA-Z\s.\-]+$/;

    // Employee Name
    if (name === "") {
        $("#errName").text("Employee name is required");
        isValid = false;
    } else if (!namePattern.test(name)) {
        $("#errName").text("Only letters, spaces, dots and hyphens allowed");
        isValid = false;
    } else if (name.length < 2) {
        $("#errName").text("Name must be at least 2 characters");
        isValid = false;
    }

    // Father Name
    if (father === "") {
        $("#errFather").text("Father name identity required");
        isValid = false;
    } else if (!namePattern.test(father)) {
        $("#errFather").text("Only letters, spaces, dots and hyphens allowed");
        isValid = false;
    } else if (father.length < 2) {
        $("#errFather").text("Name must be at least 2 characters");
        isValid = false;
    }

    // CNIC
    if (cnic === "") {
        $("#errCnic").text("CNIC identifier required");
        isValid = false;
    } else if (!/^[0-9]{5}-[0-9]{7}-[0-9]{1}$|^[0-9]{13}$/.test(cnic)) {
        $("#errCnic").text("CNIC structural footprint requires exactly 13 digits");
        isValid = false;
    }

    // Phone
    if (phone === "") {
        $("#errPhone").text("Primary contact line required");
        isValid = false;
    } else if (!/^\+923[0-9]{9}$/.test(phone)) {
        $("#errPhone").text("Phone number must be like +923xxxxxxxxx");
        isValid = false;
    }

    // Date of Birth
    if (dob === "") {
        $("#errDob").text("Valid Date of Birth required");
        isValid = false;
    } else {
        const todayStr = new Date().toISOString().split('T')[0];
        if (dob >= todayStr) {
            $("#errDob").text("Date of Birth must be a past date (cannot be today or in the future)");
            isValid = false;
        }
    }

    // Gender
    if (gender === "") {
        $("#errGender").text("Please match gender option");
        isValid = false;
    }

    // Role
    if (jobId <= 0) {
        $("#errJob").text("Please select job role");
        isValid = false;
    }

    return isValid;
}

// ========== VALIDATION: Academic Form ==========
function validateAcademicForm() {
    let isValid = true;
    $(".text-danger-custom").text("");

    let qualification = $("#Qualification").val().trim();
    let institution = $("#Institution").val().trim();
    let employeeId = parseInt($("#AcademicEmployeeId").val()) || 0;

    const namePattern = /^[a-zA-Z\s.\-]+$/;

    // Employee ID check
    if (employeeId <= 0) {
        showToast("Employee not selected", "danger");
        isValid = false;
    }

    // Qualification
    if (qualification === "") {
        $("#errQualification").text("Qualification is required");
        isValid = false;
    } else if (!namePattern.test(qualification)) {
        $("#errQualification").text("Only letters, spaces, dots and hyphens allowed");
        isValid = false;
    }

    // Institution
    if (institution === "") {
        $("#errInstitution").text("Institution is required");
        isValid = false;
    } else if (!namePattern.test(institution)) {
        $("#errInstitution").text("Only letters, spaces, dots and hyphens allowed");
        isValid = false;
    }

    // Optional fields validation
    let majorSubjects = $("#MajorSubjects").val().trim();
    if (majorSubjects !== "" && !namePattern.test(majorSubjects)) {
        $("#MajorSubjects").val(majorSubjects.replace(/[^a-zA-Z\s.\-]/g, ''));
    }

    let country = $("#Country").val().trim();
    if (country !== "" && !namePattern.test(country)) {
        $("#Country").val(country.replace(/[^a-zA-Z\s.\-]/g, ''));
    }

    let city = $("#City").val().trim();
    if (city !== "" && !namePattern.test(city)) {
        $("#City").val(city.replace(/[^a-zA-Z\s.\-]/g, ''));
    }

    let passingYearVal = $("#PassingYear").val().trim();
    if (passingYearVal !== "") {
        let py = parseInt(passingYearVal);
        if (isNaN(py) || py < 1900 || py > 2100) {
            $("#errPassingYear").text("Enter a valid passing year (1900-2100)");
            isValid = false;
        }
    }

    let percentageVal = $("#Percentage").val().trim();
    if (percentageVal !== "") {
        let pct = parseFloat(percentageVal);
        if (isNaN(pct) || pct < 0 || pct > 100) {
            $("#errPercentage").text("Percentage must be between 0 and 100");
            isValid = false;
        }
    }

    let cgpaVal = $("#CGPA").val().trim();
    if (cgpaVal !== "") {
        let cgpa = parseFloat(cgpaVal);
        if (isNaN(cgpa) || cgpa < 0 || cgpa >= 100) {
            $("#errCGPA").text("CGPA must be between 0 and 99.99");
            isValid = false;
        }
    }

    return isValid;
}

// ========== TOAST ==========

function showToast(message, type = "success") {
    let toastEl = document.getElementById("appToast");
    let toastBody = document.getElementById("toastMessage");

    if (!toastEl || !toastBody) {
        console.error("Toast HTML not found");
        return;
    }

    toastBody.textContent = message;

    toastEl.classList.remove(
        "bg-success",
        "bg-danger",
        "bg-primary",
        "bg-warning"
    );

    switch (type) {
        case "success":
            toastEl.classList.add("bg-success");
            break;
        case "danger":
            toastEl.classList.add("bg-danger");
            break;
        case "primary":
            toastEl.classList.add("bg-primary");
            break;
        case "warning":
            toastEl.classList.add("bg-warning");
            break;
    }

    let toast = bootstrap.Toast.getOrCreateInstance(toastEl, {
        delay: 3000
    });

    toast.show();
}

// ========== DATA LOADING ==========

function loadRoles() {
    $.get('/Role/GetRoles', function (response) {
        let options = '<option value="">Select Role</option>';
        $.each(response, function (i, role) {
            options += `<option value="${role.RoleId}">${role.RoleName}</option>`;
        });
        $("#RoleId").html(options);
    }).fail(function () {
        showToast("Failed to load roles. Please refresh the page.", "danger");
    });
}

function loadEmployees() {
    $.get('/Employee/GetEmployees', function (response) {
        const gridData = response.map(item => {
            let formattedDate = "—";
            if (item.DateOfBirth) {
                const timestamp = parseInt(item.DateOfBirth.match(/\d+/)[0]);
                const date = new Date(timestamp);
                formattedDate = date.toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });
            }

            return {
                EmployeeId: item.EmployeeId,
                EmployeeName: item.EmployeeName ?? "—",
                FatherName: item.FatherName ?? "—",
                CNIC: item.CNIC ?? "—",
                PhoneNo: item.PhoneNo ?? "—",
                Gender: item.Gender ?? "—",
                DateOfBirth: formattedDate,
                RoleName: item.RoleName ?? "—",
                RoleId: item.RoleId,
                SmsStatus: item.SmsStatus || item.isSms || "No",
                image: item.image || "",
                rawDate: item.DateOfBirth
            };
        });

        var gridElement = document.getElementById("employeeGrid");
        var gridInstance = gridElement ? DevExpress.ui.dxDataGrid.getInstance(gridElement) : null;

        if (gridInstance) {
            gridInstance.option("dataSource", gridData);
        } else {
            $("#employeeGrid").dxDataGrid({
                dataSource: gridData,
                keyExpr: "EmployeeId",
                showBorders: true,
                showRowLines: true,
                rowAlternationEnabled: true,
                columnAutoWidth: true,
                headerFilter: { visible: true },
                filterRow: { visible: true },
                searchPanel: {
                    visible: true,
                    width: 300,
                    placeholder: "Search employees...",
                    highlightSearchText: true
                },
                paging: { pageSize: 10 },
                pager: {
                    showPageSizeSelector: true,
                    allowedPageSizes: [5, 10, 20, 50],
                    showInfo: true,
                    showNavigationButtons: true
                },
                export: {
                    enabled: true,
                    allowExportSelectedData: true
                },
                columns: [
                    {
                        dataField: "EmployeeId",
                        caption: "ID",
                        width: 80,
                        alignment: "center",
                        cssClass: "font-monospace-custom"
                    },
                    {
                        caption: "Basic Information",
                        allowSearch: true,
                        calculateCellValue: function (data) {
                            return data.EmployeeName + ' ' + data.FatherName;
                        },
                        cellTemplate: function (container, options) {
                            const data = options.data;
                            $("<div>")
                                .append($("<div>").addClass("fw-bold text-dark text-capitalize").text(data.EmployeeName))
                                .append($("<div>").addClass("sub-value").text("S/O: " + data.FatherName))
                                .appendTo(container);
                        }
                    },
                    {
                        caption: "Identification / Phone",
                        allowSearch: true,
                        calculateCellValue: function (data) {
                            return data.CNIC + ' ' + data.PhoneNo;
                        },
                        cellTemplate: function (container, options) {
                            const data = options.data;
                            $("<div>")
                                .append($("<div>").addClass("font-monospace-custom text-dark small fw-semibold").text(data.CNIC))
                                .append($("<div>").addClass("sub-value font-monospace-custom").text(data.PhoneNo))
                                .appendTo(container);
                        }
                    },
                    {
                        caption: "Demographics",
                        allowSearch: true,
                        calculateCellValue: function (data) {
                            return data.Gender + ' ' + data.DateOfBirth;
                        },
                        cellTemplate: function (container, options) {
                            const data = options.data;
                            $("<div>")
                                .append($("<div>").text(data.Gender))
                                .append($("<div>").addClass("sub-value font-monospace-custom").text(data.DateOfBirth))
                                .appendTo(container);
                        }
                    },
                    {
                        dataField: "RoleName",
                        caption: "Job Role",
                        cellTemplate: function (container, options) {
                            $("<span>")
                                .addClass("badge-role")
                                .text(options.value)
                                .appendTo(container);
                        }
                    },
                    {
                        dataField: "SmsStatus",
                        caption: "Is Married",
                        alignment: "center",
                        width: 120,
                        cellTemplate: function (container, options) {
                            const value = options.value;
                            const isYes = value === "Yes" || value === "true" || value === true || value === "TRUE";

                            var $wrapper = $("<div>").css({
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px"
                            });

                            var $checkbox = $("<div>").css({
                                width: "16px",
                                height: "16px",
                                borderRadius: "3px",
                                border: "2px solid " + (isYes ? "#1a7f37" : "#8c959f"),
                                backgroundColor: isYes ? "#1a7f37" : "transparent",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                            });

                            if (isYes) {
                                $checkbox.html("&#10003;").css({
                                    color: "#ffffff",
                                    fontSize: "11px",
                                    fontWeight: "bold",
                                    lineHeight: "1"
                                });
                            }

                            $checkbox.appendTo($wrapper);

                            $("<span>")
                                .text(isYes ? "Yes" : "No")
                                .css({
                                    color: isYes ? "#1a7f37" : "#8c959f",
                                    fontWeight: "600",
                                    fontSize: "0.85rem"
                                })
                                .appendTo($wrapper);

                            $wrapper.appendTo(container);
                        }
                    },
                    {
                        type: "buttons",
                        caption: "Actions",
                        width: 180,
                        alignment: "right",
                        fixed: true,
                        fixedPosition: "right",
                        buttons: [
                            {
                                hint: "Add Academic Record",
                                icon: "add",
                                cssClass: "dx-link-academic",
                                onClick: function (e) {
                                    openAddAcademicModal(e.row.data.EmployeeId, e.row.data.EmployeeName);
                                    e.event.preventDefault();
                                }
                            },
                            {
                                hint: "Print",
                                icon: "print",
                                cssClass: "dx-link-print",
                                onClick: function (e) {
                                    printEmployee(e.row.data.EmployeeId);
                                    e.event.preventDefault();
                                }
                            },
                            {
                                hint: "Edit",
                                icon: "edit",
                                cssClass: "dx-link-edit",
                                onClick: function (e) {
                                    editEmployee(e.row.data.EmployeeId);
                                    e.event.preventDefault();
                                }
                            },
                            {
                                hint: "Delete",
                                icon: "trash",
                                cssClass: "dx-link-delete",
                                onClick: function (e) {
                                    deleteEmployee(e.row.data.EmployeeId);
                                    e.event.preventDefault();
                                }
                            }
                        ]
                    }
                ],
                onRowPrepared: function (e) {
                    if (e.rowType === "data") {
                        e.rowElement.addClass("dx-data-row");
                    }
                }
            });
        }
    }).fail(function () {
        showToast("Failed to load employees. Please refresh the page.", "danger");
    });
}

function printEmployee(id) {
    window.open('/Employee/EmployeeReport?id=' + id, '_blank');
}

function editEmployee(id) {
    $.get('/Employee/GetEmployeeById?id=' + id, function (data) {
        $("#EmployeeId").val(data.EmployeeId);
        $("#EmployeeName").val(data.EmployeeName);
        $("#FatherName").val(data.FatherName);
        $("#CNIC").val(data.CNIC);

        if (data.DateOfBirth) {
            $("#DateOfBirth").val(data.DateOfBirth.split('T')[0]);
        } else {
            $("#DateOfBirth").val("");
        }

        $("#Gender").val(data.Gender);
        $("#PhoneNo").val(data.PhoneNo);
        $("#RoleId").val(data.RoleId);

        let rawStatus = data.isSms || data.smsStatus || data.SmsStatus;
        $("#SmsStatus").prop("checked", rawStatus === "Yes" || rawStatus === "true" || rawStatus === true);

        // ✅ IMAGE SET KARO
        setEmployeeImage(data.image);

        openEditModal();
    }).fail(function () {
        showToast("Failed to load employee details. Please try again.", "danger");
    });
}

function deleteEmployee(id) {
    if (!confirm("Are you certain you want to remove this employee entry record?")) return;

    $.post('/Employee/DeleteEmployee?id=' + id, function (res) {
        loadEmployees();
        showToast("Record deleted successfully!", "danger");
    }).fail(function () {
        showToast("Failed to delete employee. Please try again.", "danger");
    });
}

function clearForm() {
    $("#EmployeeId").val(0);
    $("#EmployeeName").val("");
    $("#FatherName").val("");
    $("#CNIC").val("");
    $("#DateOfBirth").val("");
    $("#Gender").val("");
    $("#PhoneNo").val("+92");
    $("#RoleId").val("");
    $("#SmsStatus").prop("checked", false);
    $(".text-danger-custom").text("");

    // ✅ Employee Image clear karo
    clearEmployeeImage();

    // Document table wala (purana code)
    clearFile();
    attachedDocuments = [];
    renderDocumentTable();
}

// ========== ACADEMIC RECORDS ==========

var employeeAcademicRecords = [];

function openAddAcademicModal(employeeId, employeeName) {
    clearAcademicForm();
    $("#AcademicEmployeeId").val(employeeId);
    $("#AcademicEmployeeName").val(employeeName);
    $("#academicModalTitle").html("ADD ACADEMIC RECORD <span style='font-weight:400;opacity:0.9;'>_ " + employeeName.toUpperCase() + "</span>");
    $("#academicModal").addClass("active");
    $("body").css("overflow", "hidden");

    loadAcademicRecords(employeeId);
}

function closeAcademicModal() {
    $("#academicModal").removeClass("active");
    $("body").css("overflow", "");
    clearAcademicForm();
}

// ========== ACADEMIC RECORDS LOADING & RENDERING ==========

function loadAcademicRecords(employeeId) {
    console.log("Loading academic records for employee " + employeeId);
    $.get('/AcademicRecord/GetAcademicRecords?employeeId=' + employeeId, function (response) {
        employeeAcademicRecords = response.map(item => {
            return {
                Id: item.Id,
                Qualification: item.Qualification || "—",
                Institution: item.Institution || "—",
                MajorSubjects: item.MajorSubjects || "—",
                Grade: item.Grade || "—",
                PassingYear: item.PassingYear || "—",
                Percentage: (item.Percentage !== null && item.Percentage !== undefined && item.Percentage !== "") ? item.Percentage : "—",
                CGPA: item.CGPA || "—",
                EmployeeId: item.EmployeeId,
                DocumentImage: item.DocumentImage || "",
                City: item.City || "—",
                Country: item.Country || "—"
            };
        });
        renderAcademicRecordsTable();
    }).fail(function (xhr) {
        console.log("Failed to load academic records", xhr);
        showToast("Failed to load academic records", "danger");
    });
}

function renderAcademicRecordsTable() {
    var tbody = $("#tempAcademicTableBody");
    tbody.empty();
    $("#recordCountBadge").text(employeeAcademicRecords.length);

    if (employeeAcademicRecords.length === 0) {
        tbody.append(
            '<tr id="emptyAcademicRow">' +
            '<td colspan="6" style="text-align: center; color: #8c959f; padding: 20px; font-style: italic;">' +
            'No academic records found for this employee.' +
            '</td></tr>'
        );
        return;
    }

    employeeAcademicRecords.forEach(function (rec) {
        var fileBadge = "";
        if (rec.DocumentImage) {
            var fileName = rec.DocumentImage.split('/').pop();
            var ext = fileName.split('.').pop().toLowerCase();
            var isPdf = ext === 'pdf';
            var iconClass = isPdf ? "fa-file-pdf text-danger" : "fa-file-image text-success";
            fileBadge = '<div style="font-size: 0.75rem; color: #1a7f37; margin-top: 4px;" class="d-flex align-items-center gap-1">' +
                '<a href="' + rec.DocumentImage + '" target="_blank" class="text-success text-decoration-none d-flex align-items-center gap-1" style="font-weight: 500;">' +
                '<i class="fas ' + iconClass + '"></i> ' +
                '<span>' + fileName.substring(Math.max(0, fileName.indexOf('_') + 1)) + '</span>' +
                '</a>' +
                '</div>';
        }

        var row = '<tr style="border-bottom: 1px solid #f0f2f5;">' +
            '<td style="padding: 10px 12px; vertical-align: middle;">' +
            '<div style="font-weight: 600; color: #1f2328;">' + rec.Qualification + '</div>' +
            (rec.MajorSubjects && rec.MajorSubjects !== "—" ? '<div style="font-size: 0.75rem; color: #57606a;">' + rec.MajorSubjects + '</div>' : '') +
            fileBadge +
            '</td>' +
            '<td style="padding: 10px 12px; vertical-align: middle; color: #24292f;">' + rec.Institution +
            (rec.City && rec.City !== "—" ? '<div style="font-size: 0.75rem; color: #57606a;">' + rec.City + (rec.Country && rec.Country !== "—" ? ', ' + rec.Country : '') + '</div>' : '') +
            '</td>' +
            '<td style="padding: 10px 12px; vertical-align: middle; color: #24292f;">' + (rec.Grade || '—') + '</td>' +
            '<td style="padding: 10px 12px; vertical-align: middle; color: #24292f;">' + (rec.PassingYear || '—') + '</td>' +
            '<td style="padding: 10px 12px; vertical-align: middle; color: #24292f;">' + (rec.Percentage !== "—" ? rec.Percentage + '%' : (rec.CGPA !== "—" ? 'CGPA: ' + rec.CGPA : '—')) + '</td>' +
            '<td style="padding: 10px 12px; vertical-align: middle; text-align: center; white-space: nowrap;">' +
            '<a href="#" onclick="editAcademicRecord(' + rec.Id + '); return false;" ' +
            'title="Edit Record" ' +
            'class="temp-table-btn temp-edit-btn" style="margin-right: 8px;">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events: none;">' +
            '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>' +
            '<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>' +
            '</svg>' +
            '</a>' +
            '<a href="#" onclick="deleteAcademicRecord(' + rec.Id + '); return false;" ' +
            'title="Delete Record" ' +
            'class="temp-table-btn temp-delete-btn">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events: none;">' +
            '<polyline points="3 6 5 6 21 6"></polyline>' +
            '<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>' +
            '<line x1="10" y1="11" x2="10" y2="17"></line>' +
            '<line x1="14" y1="11" x2="14" y2="17"></line>' +
            '</svg>' +
            '</a></td></tr>';
        tbody.append(row);
    });
}

function editAcademicRecord(id) {
    var record = employeeAcademicRecords.find(r => r.Id === id);
    if (!record) return;

    $("#AcademicId").val(record.Id);
    $("#Qualification").val(record.Qualification !== "—" ? record.Qualification : "");
    $("#Institution").val(record.Institution !== "—" ? record.Institution : "");
    $("#MajorSubjects").val(record.MajorSubjects !== "—" ? record.MajorSubjects : "");
    $("#Grade").val(record.Grade !== "—" ? record.Grade : "");
    $("#Country").val(record.Country !== "—" ? record.Country : "");
    $("#City").val(record.City !== "—" ? record.City : "");
    $("#Percentage").val(record.Percentage !== "—" ? record.Percentage : "");
    $("#PassingYear").val(record.PassingYear !== "—" ? record.PassingYear : "");
    $("#CGPA").val(record.CGPA !== "—" ? record.CGPA : "");

    $("#DocumentImage").val("").removeData("tempFile");
    $("#previewContainer").empty();

    if (record.DocumentImage) {
        $("#DocumentImage").data("existingPath", record.DocumentImage);
        var fileName = record.DocumentImage.split('/').pop();
        var ext = fileName.split('.').pop().toLowerCase();
        if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'jfif'].indexOf(ext) !== -1) {
            $('#previewContainer').html(
                '<div class="mt-2">' +
                '<img id="imgPreview" src="' + record.DocumentImage + '" style="max-width: 120px; max-height: 120px; border: 1px solid #ddd; padding: 2px; border-radius: 4px;" />' +
                '<p class="text-muted small mt-1 mb-0">' + fileName.substring(Math.max(0, fileName.indexOf('_') + 1)) + '</p>' +
                '</div>'
            );
        } else {
            $('#previewContainer').html(
                '<div class="mt-2 d-flex align-items-center gap-2" style="background:#f6f8fa; border:1px solid #d0d7de; padding:8px 12px; border-radius:6px;">' +
                '<i class="fas fa-file-pdf text-danger" style="font-size: 1.5rem;"></i>' +
                '<span class="text-dark small fw-semibold">' + fileName.substring(Math.max(0, fileName.indexOf('_') + 1)) + '</span>' +
                '</div>'
            );
        }
    } else {
        $("#DocumentImage").removeData("existingPath");
    }

    $("#academicModalTitle").html("EDIT ACADEMIC RECORD <span style='font-weight:400;opacity:0.9;'>_ " + $("#AcademicEmployeeName").val().toUpperCase() + "</span>");
    showToast("Record loaded for editing. Make changes and click Save.", "primary");
}

function deleteAcademicRecord(id) {
    if (!confirm("Are you certain you want to remove this academic record?")) return;

    console.log("Deleting record ID: " + id);
    $.post('/AcademicRecord/DeleteAcademicRecord?id=' + id, function (res) {
        if (res.success) {
            showToast("Record deleted successfully!", "success");
            var employeeId = $("#AcademicEmployeeId").val();
            loadAcademicRecords(employeeId);

            if (parseInt($("#AcademicId").val()) === id) {
                clearFormOnly();
                $("#academicModalTitle").html("ADD ACADEMIC RECORD <span style='font-weight:400;opacity:0.9;'>_ " + $("#AcademicEmployeeName").val().toUpperCase() + "</span>");
            }
        } else {
            showToast("Error: " + res.message, "danger");
        }
    }).fail(function (xhr) {
        console.log("Delete failed", xhr);
        showToast("Failed to delete record", "danger");
    });
}

function clearFormOnly() {
    $("#AcademicId").val(0);
    $("#Qualification").val("");
    $("#Institution").val("");
    $("#MajorSubjects").val("");
    $("#Grade").val("");
    $("#Country").val("");
    $("#City").val("");
    $("#Percentage").val("");
    $("#PassingYear").val("");
    $("#CGPA").val("");
    $("#DocumentImage").val("").removeData("existingPath").removeData("tempFile");
    $("#previewContainer").empty();
    $(".text-danger-custom").text("");
}

function handleAcademicFileSelect(input) {
    if (input.files && input.files[0]) {
        var file = input.files[0];
        $("#DocumentImage").removeData("tempFile");

        var ext = file.name.split('.').pop().toLowerCase();
        if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'jfif'].indexOf(ext) !== -1) {
            var reader = new FileReader();
            reader.onload = function (e) {
                $('#previewContainer').html(
                    '<div class="mt-2">' +
                    '<img id="imgPreview" src="' + e.target.result + '" style="max-width: 120px; max-height: 120px; border: 1px solid #ddd; padding: 2px; border-radius: 4px;" />' +
                    '<p class="text-muted small mt-1 mb-0">' + file.name + '</p>' +
                    '</div>'
                );
            };
            reader.readAsDataURL(file);
        } else {
            $('#previewContainer').html(
                '<div class="mt-2 d-flex align-items-center gap-2" style="background:#f6f8fa; border:1px solid #d0d7de; padding:8px 12px; border-radius:6px;">' +
                '<i class="fas fa-file-pdf text-danger" style="font-size: 1.5rem;"></i>' +
                '<span class="text-dark small fw-semibold">' + file.name + '</span>' +
                '</div>'
            );
        }
    }
}

function clearAcademicFile() {
    $("#DocumentImage").val('').removeData("tempFile");
    $("#previewContainer").empty();
}

function saveAcademicRecord() {
    if (!validateAcademicForm()) {
        return;
    }

    var id = parseInt($("#AcademicId").val()) || 0;
    var employeeId = $("#AcademicEmployeeId").val();
    var isEdit = id > 0;

    var formData = new FormData();
    formData.append('Id', id);
    formData.append('EmployeeId', employeeId);
    formData.append('Qualification', $("#Qualification").val());
    formData.append('Institution', $("#Institution").val());
    formData.append('MajorSubjects', $("#MajorSubjects").val());
    formData.append('Grade', $("#Grade").val());
    formData.append('Country', $("#Country").val());
    formData.append('City', $("#City").val());
    formData.append('Percentage', $("#Percentage").val() || "");
    formData.append('PassingYear', $("#PassingYear").val() || "");
    formData.append('CGPA', $("#CGPA").val() || "");

    var existingPath = $("#DocumentImage").data("existingPath") || "";
    formData.append('DocumentImage', existingPath);

    var fileInput = document.getElementById('DocumentImage');
    if (fileInput.files.length > 0) {
        formData.append('DocumentFile', fileInput.files[0]);
    } else {
        var tempFile = $("#DocumentImage").data("tempFile");
        if (tempFile) {
            formData.append('DocumentFile', tempFile);
        }
    }

    $("#btnSaveAcademic").prop('disabled', true).text('Saving...');

    $.ajax({
        url: '/AcademicRecord/SaveAcademicRecord',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            $("#btnSaveAcademic").prop('disabled', false).text('Save');
            if (res.success) {
                clearFormOnly();
                loadAcademicRecords(employeeId);
                showToast(isEdit ? "Record updated successfully!" : "Record saved successfully!", "success");

                // Reset title back to ADD mode
                $("#academicModalTitle").html("ADD ACADEMIC RECORD <span style='font-weight:400;opacity:0.9;'>_ " + $("#AcademicEmployeeName").val().toUpperCase() + "</span>");
            } else {
                showToast("Error: " + (res.message || "Failed to save record"), "danger");
            }
        },
        error: function (xhr) {
            $("#btnSaveAcademic").prop('disabled', false).text('Save');
            showToast("Server error while saving record", "danger");
        }
    });
}

// ========== CLEAR ACADEMIC FORM ==========

function clearAcademicForm() {
    $("#AcademicId").val(0);
    $("#AcademicEmployeeId").val("");
    $("#AcademicEmployeeName").val("");
    $("#Qualification").val("");
    $("#Institution").val("");
    $("#MajorSubjects").val("");
    $("#Grade").val("");
    $("#Country").val("");
    $("#City").val("");
    $("#Percentage").val("");
    $("#PassingYear").val("");
    $("#CGPA").val("");
    $("#DocumentImage").val("").removeData("existingPath").removeData("tempFile");
    $("#previewContainer").empty();
    $(".text-danger-custom").text("");

    clearAcademicFile();

    employeeAcademicRecords = [];
    renderAcademicRecordsTable();
}