var employeesLoaded = false;
var employeesData = [];

$(document).ready(function () {
    loadEmployees();
    loadAcademicRecords();

    $("#btnSave").on("click", function (e) {
        e.preventDefault();
        console.log("Save button clicked");
        saveAcademicRecord();
    });

    $("#btnNext").on("click", function (e) {
        e.preventDefault();
        console.log("Next button clicked");
        saveAndNext();
    });

    $("#btnCancel").on("click", function (e) {
        e.preventDefault();
        console.log("Cancel button clicked");
        clearForm();
    });

    $(document).on('click', '#academicModal', function (e) {
        if (e.target === this) {
            closeAcademicModal();
        }
    });

    $(document).on('keydown', function (e) {
        if (e.key === "Escape" && $("#academicModal").hasClass("active")) {
            closeAcademicModal();
        }
    });
});

// ========== REAL-TIME SANITIZATION FUNCTION ==========
function sanitizeName(input) {
    input.value = input.value.replace(/[^a-zA-Z\s.\-]/g, '');
}

function openAddAcademicModal(employeeId, employeeName) {
    clearForm();
    $("#EmployeeId").val(employeeId);
    $("#EmployeeNameDisplay").val(employeeName);
    $("#employeeNameInTitle").html("ADD ACADEMIC RECORD " + '_' + employeeName);
    $("#btnSave").text("Save").show();
    $("#btnNext").text("Next").show();
    $("#btnCancel").addClass("d-none");
    $("#academicModal").addClass("active");
    $("body").css("overflow", "hidden");
}

function openEditModal() {
    console.log("Opening Edit Modal");
    $("#modalTitle").text("EDIT ACADEMIC RECORD");
    $("#btnSave").text("Update Record").show();
    $("#btnNext").hide();
    $("#btnCancel").removeClass("d-none").text("Clear");
    $("#academicModal").addClass("active");
    $("body").css("overflow", "hidden");
}

function closeAcademicModal() {
    console.log("Closing Modal");
    $("#academicModal").removeClass("active");
    $("body").css("overflow", "");
    clearForm();
}

// ========== UPDATE MODAL TITLE WITH EMPLOYEE NAME ==========
function updateModalTitle(baseTitle, employeeName) {
    var titleElement = document.getElementById('academicModal');
    var nameSpan = document.getElementById("employeeNameInTitle");

    if (nameSpan) {
        if (employeeName && employeeName !== "—") {
            nameSpan.textContent = " OF " + employeeName.toUpperCase();
        } else {
            nameSpan.textContent = "";
        }
    }
}

// ========== FILE HANDLING ==========

function handleFileSelect(input) {
    console.log("File selected");
    if (input.files && input.files[0]) {
        var file = input.files[0];
        $("#fileDisplayName").val(file.name);
        $("#selectedFileName").text(file.name);
        $("#selectedFileDisplay").show();

        var reader = new FileReader();
        reader.onload = function (e) {
            if ($('#imgPreview').length === 0) {
                $('#previewContainer').html(
                    '<div class="mt-2">' +
                    '<img id="imgPreview" src="' + e.target.result + '" style="max-width: 120px; max-height: 120px; border: 1px solid #ddd; padding: 2px; border-radius: 4px;" />' +
                    '<p class="text-muted small mt-1 mb-0">' + file.name + '</p>' +
                    '</div>'
                );
            } else {
                $('#imgPreview').attr('src', e.target.result);
                $('#previewContainer p').text(file.name);
            }
        };
        reader.readAsDataURL(file);

        addDocumentToTable(file.name);
    }
}

function clearFile() {
    console.log("Clearing file");
    $("#DocumentImage").val('');
    $("#fileDisplayName").val('');
    $("#selectedFileDisplay").hide();
    $("#previewContainer").empty();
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
        tbody.append('<tr id="emptyRow"><td colspan="4" style="text-align: center; color: #6c757d; padding: 20px;">No documents attached</td></tr>');
        return;
    }

    attachedDocuments.forEach(function (doc) {
        var row = '<tr>' +
            '<td>' + doc.name + '</td>' +
            '<td>' + doc.date + '</td>' +
            '<td>' + doc.createdBy + '</td>' +
            '<td><a href="#" style="color: #dc3545; text-decoration: none; font-weight: 500;" onclick="removeDocument(' + doc.id + '); return false;">Delete</a></td>' +
            '</tr>';
        tbody.append(row);
    });
}

// ========== SAVE FUNCTIONS ==========

function saveAcademicRecord() {
    console.log("saveAcademicRecord called");

    if (!validateForm()) {
        console.log("Validation failed");
        return;
    }

    var isEdit = parseInt($("#Id").val()) > 0;
    var id = parseInt($("#Id").val()) || 0;

    console.log("Is Edit: " + isEdit + ", ID: " + id);

    var formData = new FormData();
    formData.append('Id', id);
    formData.append('EmployeeId', $("#EmployeeId").val());
    formData.append('Qualification', $("#Qualification").val());
    formData.append('Institution', $("#Institution").val());
    formData.append('MajorSubjects', $("#MajorSubjects").val());
    formData.append('Grade', $("#Grade").val());
    formData.append('Country', $("#Country").val());
    formData.append('City', $("#City").val());
    formData.append('Percentage', $("#Percentage").val() || null);
    formData.append('PassingYear', $("#PassingYear").val() || null);
    formData.append('CGPA', $("#CGPA").val() || null);

    var existingPath = $("#DocumentImage").data("existingPath") || "";
    formData.append('DocumentImage', existingPath);

    var fileInput = document.getElementById('DocumentImage');
    if (fileInput.files.length > 0) {
        formData.append('DocumentFile', fileInput.files[0]);
    }

    console.log("Sending AJAX request...");

    $.ajax({
        url: '/AcademicRecord/SaveAcademicRecord',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            console.log("Save success", res);
            if (res.success) {
                closeAcademicModal();
                loadAcademicRecords();
                if (isEdit) {
                    showToast("Record updated successfully!", "primary");
                } else {
                    showToast("Record saved successfully!", "success");
                }
            } else {
                showToast("Error: " + res.message, "danger");
            }
        },
        error: function (xhr, status, error) {
            console.log("Save error", xhr, status, error);
            showToast("Error: " + (xhr.responseText || error), "danger");
        }
    });
}

function saveAndNext() {
    console.log("saveAndNext called");

    if (!validateForm()) {
        console.log("Validation failed");
        return;
    }

    var formData = new FormData();
    formData.append('Id', 0);
    formData.append('EmployeeId', $("#EmployeeId").val());
    formData.append('Qualification', $("#Qualification").val());
    formData.append('Institution', $("#Institution").val());
    formData.append('MajorSubjects', $("#MajorSubjects").val());
    formData.append('Grade', $("#Grade").val());
    formData.append('Country', $("#Country").val());
    formData.append('City', $("#City").val());
    formData.append('Percentage', $("#Percentage").val() || null);
    formData.append('PassingYear', $("#PassingYear").val() || null);
    formData.append('CGPA', $("#CGPA").val() || null);

    var existingPath = $("#DocumentImage").data("existingPath") || "";
    formData.append('DocumentImage', existingPath);

    var fileInput = document.getElementById('DocumentImage');
    if (fileInput.files.length > 0) {
        formData.append('DocumentFile', fileInput.files[0]);
    }

    $.ajax({
        url: '/AcademicRecord/SaveAcademicRecord',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            console.log("Save and Next success", res);
            if (res.success) {
                clearForm();
                var currentEmpId = $("#EmployeeId").val();
                var currentEmpName = $("#EmployeeNameDisplay").val();
                $("#EmployeeId").val(currentEmpId);
                $("#EmployeeNameDisplay").val(currentEmpName);
                updateModalTitle("ADD ACADEMIC RECORD", currentEmpName);
                loadAcademicRecords();
                showToast("Record saved! Add next record.", "success");
            } else {
                showToast("Error: " + res.message, "danger");
            }
        },
        error: function (xhr, status, error) {
            console.log("Save and Next error", xhr, status, error);
            showToast("Error: " + (xhr.responseText || error), "danger");
        }
    });
}

// ========== VALIDATION ==========


function validateForm() {
    console.log("Validating form...");
    let isValid = true;
    $(".text-danger-custom").text("");

    let employeeId = parseInt($("#EmployeeId").val()) || 0;
    let qualification = $("#Qualification").val().trim();
    let institution = $("#Institution").val().trim();
    let majorSubjects = $("#MajorSubjects").val().trim();
    let country = $("#Country").val().trim();
    let city = $("#City").val().trim();

    // Pattern: Only letters, spaces, dots, hyphens
    const namePattern = /^[a-zA-Z\s.\-]+$/;

    // Employee ID check
    if (employeeId <= 0) {
        $("#errEmployee").text("Please select employee");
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

    // Major Subjects (optional but if filled, must be valid)
    if (majorSubjects !== "" && !namePattern.test(majorSubjects)) {
        // Real-time sanitize already handles this, but double-check
        $("#MajorSubjects").val(majorSubjects.replace(/[^a-zA-Z\s.\-]/g, ''));
    }

    // Country (optional but if filled, must be valid)
    if (country !== "" && !namePattern.test(country)) {
        $("#Country").val(country.replace(/[^a-zA-Z\s.\-]/g, ''));
    }

    // City (optional but if filled, must be valid)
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

    console.log("Validation result: " + isValid);
    return isValid;
}

// ========== TOAST ==========

function showToast(message, type) {
    type = type || 'success';
    console.log("Toast: " + message + " (" + type + ")");
    var toastEl = document.getElementById('appToast');
    if (!toastEl) { alert(message); return; }
    var toastBody = document.getElementById('toastMessage');
    toastBody.textContent = message;

    toastEl.classList.remove('bg-success', 'bg-danger', 'bg-primary', 'bg-warning');

    if (type === 'success') toastEl.classList.add('bg-success');
    else if (type === 'danger') toastEl.classList.add('bg-danger');
    else if (type === 'primary') toastEl.classList.add('bg-primary');
    else if (type === 'warning') toastEl.classList.add('bg-warning');
    else toastEl.classList.add('bg-success');

    if (typeof bootstrap !== 'undefined' && bootstrap.Toast) {
        var toastInstance = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 });
        toastInstance.show();
    } else {
        toastEl.classList.add('show');
        setTimeout(function () { toastEl.classList.remove('show'); }, 3500);
    }
}

// ========== DATA LOADING ==========

function loadEmployees(callback) {
    console.log("Loading employees...");
    $.get('/Employee/GetEmployees', function (response) {
        employeesData = response;
        employeesLoaded = true;
        console.log("Employees loaded successfully");

        if (callback && typeof callback === 'function') {
            callback();
        }
    }).fail(function (xhr) {
        console.log("Failed to load employees", xhr);
        showToast("Failed to load employees", "danger");
    });
}

function loadAcademicRecords() {
    console.log("Loading academic records...");
    $.get('/AcademicRecord/GetAcademicRecords', function (response) {
        const gridData = response.map(item => {
            return {
                Id: item.Id,
                EmployeeName: item.EmployeeName || "—",
                Qualification: item.Qualification || "—",
                Institution: item.Institution || "—",
                MajorSubjects: item.MajorSubjects || "—",
                Grade: item.Grade || "—",
                PassingYear: item.PassingYear || "—",
                Percentage: (item.Percentage !== null && item.Percentage !== undefined && item.Percentage !== "") ? item.Percentage : "—",
                CGPA: item.CGPA || "—",
                EmployeeId: item.EmployeeId,
                DocumentImage: item.DocumentImage || ""
            };
        });

        var gridElement = document.getElementById("academicGrid");
        var gridInstance = gridElement ? DevExpress.ui.dxDataGrid.getInstance(gridElement) : null;

        if (gridInstance) {
            gridInstance.option("dataSource", gridData);
            console.log("Academic records data refreshed successfully");
        } else {
            $("#academicGrid").dxDataGrid({
                dataSource: gridData,
                keyExpr: "Id",
                showBorders: true,
                showRowLines: true,
                rowAlternationEnabled: true,
                columnAutoWidth: true,
                width: "100%",
                headerFilter: { visible: true },
                filterRow: { visible: true },
                searchPanel: { visible: true, width: 300, placeholder: "Search records..." },
                paging: { pageSize: 10 },
                pager: {
                    showPageSizeSelector: true,
                    allowedPageSizes: [5, 10, 20, 50],
                    showInfo: true
                },
                columns: [
                    {
                        dataField: "Id",
                        caption: "Id",
                        width: 60,
                        alignment: "center"
                    },
                    {
                        dataField: "EmployeeName",
                        caption: "Employee",
                        width: 130
                    },
                    {
                        dataField: "Qualification",
                        caption: "Qualification",
                        width: 120
                    },
                    {
                        dataField: "Institution",
                        caption: "Institution",
                        width: 130
                    },
                    {
                        dataField: "MajorSubjects",
                        caption: "Major Subjects",
                        width: 130
                    },
                    {
                        dataField: "Grade",
                        caption: "Grade",
                        width: 90,
                        alignment: "center"
                    },
                    {
                        dataField: "PassingYear",
                        caption: "Passing Year",
                        width: 110,
                        alignment: "center"
                    },
                    {
                        dataField: "Percentage",
                        caption: "Percentage",
                        width: 100,
                        alignment: "center"
                    },
                    {
                        dataField: "CGPA",
                        caption: "CGPA",
                        width: 80,
                        alignment: "center"
                    },
                    {
                        dataField: "DocumentImage",
                        caption: "Document",
                        width: 110,
                        alignment: "center",
                        cellTemplate: function (container, options) {
                            if (options.value) {
                                $("<a>")
                                    .attr("href", options.value)
                                    .attr("target", "_blank")
                                    .text("View File")
                                    .addClass("btn btn-sm btn-outline-primary py-1 px-2")
                                    .css({
                                        fontSize: "0.75rem",
                                        fontWeight: "600",
                                        borderRadius: "4px",
                                        textDecoration: "none"
                                    })
                                    .appendTo(container);
                            } else {
                                container.text("—");
                            }
                        }
                    },
                    {
                        type: "buttons",
                        caption: "Action",
                        width: 140,
                        alignment: "center",
                        buttons: [
                            {
                                hint: "Add Academic",
                                icon: "plus",
                                cssClass: "dx-link-add-academic",
                                onClick: function (e) {
                                    openAddAcademicModal(e.row.data.EmployeeId, e.row.data.EmployeeName);
                                    e.event.preventDefault();
                                }
                            },
                            {
                                hint: "Edit",
                                icon: "edit",
                                cssClass: "dx-link-edit",
                                onClick: function (e) {
                                    editAcademicRecord(e.row.data.Id);
                                    e.event.preventDefault();
                                }
                            },
                            {
                                hint: "Delete",
                                icon: "trash",
                                cssClass: "dx-link-delete",
                                onClick: function (e) {
                                    deleteAcademicRecord(e.row.data.Id);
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
            console.log("Academic records grid created successfully");
        }
    }).fail(function (xhr) {
        console.log("Failed to load academic records", xhr);
        showToast("Failed to load academic records", "danger");
    });
}

function editAcademicRecord(id) {
    console.log("Editing record ID: " + id);
    $.get('/AcademicRecord/GetAcademicRecordById?id=' + id, function (data) {
        console.log("Edit data received", data);

        $("#Id").val(data.Id);
        $("#EmployeeId").val(data.EmployeeId);
        $("#EmployeeNameDisplay").val(data.EmployeeName || "—");
        $("#Qualification").val(data.Qualification);
        $("#Institution").val(data.Institution);
        $("#MajorSubjects").val(data.MajorSubjects);
        $("#Grade").val(data.Grade);
        $("#Country").val(data.Country);
        $("#City").val(data.City);
        $("#Percentage").val(data.Percentage);
        $("#PassingYear").val(data.PassingYear);
        $("#CGPA").val(data.CGPA);

        updateModalTitle("EDIT ACADEMIC RECORD", data.EmployeeName);

        if (data.DocumentImage) {
            $("#DocumentImage").data("existingPath", data.DocumentImage);

            var ext = data.DocumentImage.split('.').pop().toLowerCase();
            if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'jfif'].indexOf(ext) !== -1) {
                if ($('#imgPreview').length === 0) {
                    $('#previewContainer').html(
                        '<div class="mt-2">' +
                        '<img id="imgPreview" src="' + data.DocumentImage + '" style="max-width: 120px; max-height: 120px; border: 1px solid #ddd; padding: 2px; border-radius: 4px;" />' +
                        '<p class="text-muted small mt-1 mb-0">Existing file</p>' +
                        '</div>'
                    );
                } else {
                    $('#imgPreview').attr('src', data.DocumentImage);
                    $('#previewContainer p').text('Existing file');
                }
            }

            $("#fileDisplayName").val(data.DocumentImage.split('/').pop());
            $("#selectedFileName").text(data.DocumentImage.split('/').pop());
            $("#selectedFileDisplay").show();
        }

        openEditModal();
    }).fail(function (xhr) {
        console.log("Failed to load record for edit", xhr);
        showToast("Failed to load record for editing", "danger");
    });
}

function deleteAcademicRecord(id) {
    if (!confirm("Are you certain you want to remove this academic record?")) return;

    console.log("Deleting record ID: " + id);
    $.post('/AcademicRecord/DeleteAcademicRecord?id=' + id, function (res) {
        console.log("Delete success", res);
        loadAcademicRecords();
        showToast("Record deleted successfully!", "danger");
    }).fail(function (xhr) {
        console.log("Delete failed", xhr);
        showToast("Failed to delete record", "danger");
    });
}

function clearForm() {
    console.log("Clearing form...");
    $("#Id").val(0);
    $("#EmployeeId").val("");
    $("#EmployeeNameDisplay").val("");
    $("#Qualification").val("");
    $("#Institution").val("");
    $("#MajorSubjects").val("");
    $("#Grade").val("");
    $("#Country").val("");
    $("#City").val("");
    $("#Percentage").val("");
    $("#PassingYear").val("");
    $("#CGPA").val("");
    $("#DocumentImage").val("").removeData("existingPath");
    $("#previewContainer").empty();
    $(".text-danger-custom").text("");

    var nameSpan = document.getElementById("employeeNameInTitle");
    if (nameSpan) {
        nameSpan.textContent = "";
    }

    clearFile();
    attachedDocuments = [];
    renderDocumentTable();

    $("#btnSave").text("Save");
    $("#btnNext").show();
    $("#btnCancel").addClass("d-none");
    $("#modalTitle").text("ADD ACADEMIC RECORD");

    console.log("Form cleared");
}