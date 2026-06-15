
$(document).ready(function () {
    loadRoles();


    $("#btnSave").click(function () {
        if (!validateForm()) return;

        var isEdit = parseInt($("#RoleId").val()) > 0;

        var roleObj = {
            RoleId: parseInt($("#RoleId").val()) || 0,
            RoleName: $("#RoleName").val().trim(),
            Description: $("#Description").val().trim()
        };

        $.post('/Role/SaveRole', roleObj, function (res) {
            clearForm();
            loadRoles();
            if (isEdit) {
                showToast("Record edited successfully!", "primary");
            } else {
                showToast("Record added successfully!", "success");
            }
        });
    });
});



function showToast(message, type) {
    type = type || 'success';
    var toastEl = document.getElementById('appToast');
    var toastBody = document.getElementById('toastMessage');

    if (!toastEl || !toastBody) return;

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


function validateForm() {
    let isValid = true;
    $(".text-danger-custom").text("");

    let roleName = $("#RoleName").val().trim();

    if (roleName === "") {
        $("#errRoleName").text("Role designation name can not be empty.");
        isValid = false;
    }

    return isValid;
}


function loadRoles() {
    $.get('/Role/GetRoles', function (response) {
        const gridData = response.map(item => ({
            RoleId: item.RoleId,
            RoleName: item.RoleName ?? "—",
            Description: item.Description ?? "—"
        }));

        $("#roleGrid").dxDataGrid({
            dataSource: gridData,
            keyExpr: "RoleId",
            showBorders: true,
            showRowLines: true,
            rowAlternationEnabled: true,
            columnAutoWidth: true,
            headerFilter: { visible: true },
            filterRow: { visible: true },
            searchPanel: { visible: true, width: 300, placeholder: "Search roles..." },
            paging: { pageSize: 10 },
            pager: {
                showPageSizeSelector: true,
                allowedPageSizes: [5, 10, 20, 50],
                showInfo: true
            },
            export: {
                enabled: true,
                allowExportSelectedData: true
            },
            columns: [
                {
                    dataField: "RoleId",
                    caption: "System ID",
                    width: 120,
                    alignment: "center",
                    cssClass: "font-monospace-custom"
                },
                {
                    dataField: "RoleName",
                    caption: "Role Name",
                    width: 250,
                    cellTemplate: function (container, options) {
                        $("<span>")
                            .addClass("badge-role px-3 py-2 fs-6 fw-semibold")
                            .text(options.value)
                            .appendTo(container);
                    }
                },
                {
                    dataField: "Description",
                    caption: "Description / Scope",
                    cellTemplate: function (container, options) {
                        $("<span>")
                            .addClass("text-muted small")
                            .text(options.value)
                            .appendTo(container);
                    }
                },
                {
                    type: "buttons",
                    caption: "Actions",
                    width: 100,
                    alignment: "right",
                    fixed: true,
                    fixedPosition: "right",
                    buttons: [
                        {
                            hint: "Edit",
                            icon: "edit",
                            cssClass: "dx-link-edit",
                            onClick: function (e) {
                                editRole(e.row.data.RoleId);
                                e.event.preventDefault();
                            }
                        },
                        {
                            hint: "Delete",
                            icon: "trash",
                            cssClass: "dx-link-delete",
                            onClick: function (e) {
                                deleteRole(e.row.data.RoleId);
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
    });
}


function editRole(id) {
    $.get('/Role/GetRoleById?id=' + id, function (data) {
        if (data) {
            $("#RoleId").val(data.roleId);
            $("#RoleName").val(data.roleName);
            $("#Description").val(data.description);

            $("#formHeading").text("Modify System Role Configuration");
            $("#btnSave").text("Update Designation").removeClass("btn-save-custom").addClass("btn-primary");
            $("#btnCancel").removeClass("d-none");

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
}


function deleteRole(id) {
    if (!confirm("Are you completely certain you want to purge this system role identity?")) return;

    $.post('/Role/DeleteRole?id=' + id, function (res) {
        loadRoles();
        showToast("Record deleted successfully!", "danger");
    });
}


function clearForm() {
    $("#RoleId").val(0);
    $("#RoleName").val("");
    $("#Description").val("");
    $(".text-danger-custom").text("");

    $("#formHeading").text("Add New Job Role");
    $("#btnSave").text("Save Configuration").addClass("btn-save-custom").removeClass("btn-primary");
    $("#btnCancel").addClass("d-none");
}