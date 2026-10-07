let ClientName;
let editUserCode;
let tableData = [];
let editingSrNo = null;
var AlarmCodeCheck = 0;
var HeaderCheck = 0;

// ======================================================
// DOCUMENT READY
// ======================================================
$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");
    const params = new URLSearchParams(window.location.search);
    const srNo = params.get("id");
    const client = params.get("client");
    const panelModel = params.get("PanelModelCode");
    const panelType = params.get("panelType");
    const panelid = params.get("PanelID");
    const SiteName = params.get("SiteName");
    const paneltype1 = params.get("paneltype");

    editUserCode = sessionStorage.getItem("EditUserCode");

    if (editUserCode) {
        $("#clientDropdown").val(client);
        loadPanelId()
    } else {
        if (savedClient) {
            $("#clientDropdown").val(savedClient);
            loadPanelId()
        }
    }



    Promise.all([loadBranchCode(), loadPanelModel(), loadPanelType()]).then(function () {
        // This code will execute ONLY after all 4 functions are completed
        if (editUserCode == "" || editUserCode == null) {

            // Enable fields
            $("#clientDropdown").prop("disabled", false);
            $("#panelModelDropdown").prop("disabled", false);
            $("#panelTypeDropdown").prop("disabled", false);
            $("#PanelIdDropdown").prop("disabled", false);
        } else {
            // Disable fields
            $("#clientDropdown").prop("disabled", true);
            $("#panelModelDropdown").prop("disabled", true);
            $("#panelTypeDropdown").prop("disabled", true);
            // $("#PanelIdDropdown").prop("disabled", true);
            // Set values AFTER dropdowns are loaded
            $("#txtSiteName").val(SiteName);
            $("#clientDropdown").val(client);
            $("#panelModelDropdown").val(panelModel);
            $("#panelTypeDropdown").val(paneltype1);
            $("#PanelIdDropdown").val(panelid);
            // This will execute after all dropdown loading functions
            LoadShowList(client, panelModel, paneltype1, panelid);
        }
    })
        .catch(function (error) {
            console.error("Dropdown loading error:", error);
        });
});

// ======================================================
// CLIENT CHANGE
// ======================================================
$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    loadPanelId();
    loadPanelModel();
    loadPanelType();
    loadBranchCode();
});

// ======================================================
// SAVE BUTTON
// ======================================================
$("#saveBtn").click(function () {
    AddEditPanelConfiguration();
});

// ======================================================
// Branch Code
// ======================================================
$("#branchCodeDropdown").change(function () {
    var branchCode = $(this).val();
    if (!branchCode) {
        $("#txtSiteName").val("");
        return;
    }

    $.ajax({
        url: "/PanelConfiguration/GetPanelIDByBranchCode",
        type: "GET",
        data: {
            branchCode: branchCode
        }, success: function (response) {
            if (response && response.length > 0) {
                if (!editUserCode) {
                    $("#txtSiteName").val(response[0].siteName);
                }
            } else {
                $("#txtSiteName").val("");
            }
        }, error: function (xhr, status, error) {
            console.log(error);
            alert("Unable to load Site Name.");
        }
    });
});

// ======================================================
// CANCEL BUTTON
// ======================================================
$("#cancelBtn").click(function () {
    window.location.href = "/PanelConfiguration/PanelConfiguration?t=" + new Date().getTime();
});

// ======================================================
// NEW BUTTON
// ======================================================
$("#newBtn").click(function () {
    $("#txtAlarmCode").val("");
    $("#txtAlarmName").val("");
    $("#txtDescription").val("");
    $("#txtCameraNo").val("");
    $("#divChildElement").css("display", "block");
});

// ======================================================
// SHOW BUTTON
// ======================================================
$("#showBtn").click(function () {
    let clientCode = $("#clientDropdown").val();
    let panelModel = $("#panelModelDropdown option:selected").text();
    let panelType = $("#panelTypeDropdown").val();
    let PanelID = $("#PanelIdDropdown").val();
    $("#divChildElement").css("display", "none");
    LoadShowList(clientCode, panelModel, panelType, PanelID);
});

// ======================================================
// LOAD PANEL MODEL
// ======================================================
function loadPanelModel() {
    $.ajax({
        url: "/PanelConfiguration/GetListPanelModelPanelConfiguration",
        type: "GET",
        success: function (response) {
            var ddl = $("#panelModelDropdown");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.panelcode,
                        text: item.panelmodel
                    })
                );
            });
            if (editUserCode) {
                const params = new URLSearchParams(window.location.search);
                const panelModel = params.get("PanelModelCode");
                $("#panelModelDropdown").val(panelModel);
            }
        }, error: function () {
            alert("Unable to load panel model.");
        }
    });
}

// ======================================================
// LOAD PANEL TYPE
// ======================================================
function loadPanelType() {
    $.ajax({
        url: "/PanelConfiguration/GetListPanelTypePanelConfiguration",
        type: "GET",
        success: function (response) {
            var ddl = $("#panelTypeDropdown");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.code,
                        text: item.name
                    })
                );
            });
            if (editUserCode) {
                const params = new URLSearchParams(window.location.search);
                const paneltype1 = params.get("paneltype");
                $("#panelTypeDropdown").val(paneltype1);
            }
        }, error: function () {
            alert("Unable to load panel type.");
        }
    });
}

// ======================================================
// LOAD BRANCH CODE
// ======================================================
function loadBranchCode() {
    $.ajax({
        url: "/PanelConfiguration/LoadBranchComboAsClient",
        type: "GET",
        data: {
            clientCode: $("#clientDropdown").val()
        }, success: function (response) {
            var ddl = $("#branchCodeDropdown");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.branchcode,
                        text: item.branchcode
                    })
                );
            });
            $("#branchCodeDropdown").trigger("change");
        },
        error: function () {
            alert("Unable to load panel type.");
        }
    });
}

// ======================================================
// LOAD Panel ID
// ======================================================
function loadPanelId() {
    $.ajax({
        url: "/PanelConfiguration/LoadPanelIDComboAsClient",
        type: "GET",
        data: {
            clientCode: $("#clientDropdown").val()
        }, success: function (response) {
            var ddl = $("#PanelIdDropdown");
            ddl.empty();
            $.each(response, function (i, item) {
                ddl.append(
                    $("<option>", {
                        value: item.panelid,
                        text: item.panelid
                    })
                );
            });
            if (editUserCode) {
                const params = new URLSearchParams(window.location.search);
                const panelid = params.get("PanelID");
                $("#PanelIdDropdown").val(panelid);
            }
        }, error: function () {
            alert("Unable to load panel type.");
        }
    });
}

// ======================================================
// LOAD DATATABLE
// ======================================================
function LoadShowList(clientCode, panelModel, panelType, PanelID) {
    let table = $("#PanelConfigTable").DataTable();
    $.ajax({
        url: "/PanelConfiguration/GetShowPanelConfiguration?t=" + new Date().getTime(),
        type: "GET",
        data: {
            clientCode: clientCode,
            panelModel: panelModel,
            panelType: panelType,
            PanelID: PanelID
        },
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        // --------------------------------------------------
        // BEFORE SEND
        // --------------------------------------------------
        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
            table.clear().draw();
            table.search("").draw();
        },
        // --------------------------------------------------
        // SUCCESS
        // --------------------------------------------------
        success: function (response) {
            tableData = response;
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(function (item) {
                return [
                    item.alarmcode,
                    item.alarmname,
                    item.alarmdesc,
                    item.camerano,
                    item.alarmtype,
                    item.iscritical,
                    item.ismotion,
                    item.sendmail,
                    // getAlarmTypeText(item.alarmtype),
                    // getYesNoText(item.iscritical),
                    // getYesNoText(item.ismotion),
                    // getYesNoText(item.sendmail),
                    // Edit
                    '<button type="button" ' + 'class="btn btn-sm btn-primary" ' + 'onclick="Update(' + item.srno + ')">' + '<b>Edit</b>' + '</button>'
                ];
            });
            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },
        // --------------------------------------------------
        // ERROR
        // --------------------------------------------------
        error: function () {
            alert("Error loading data");
        },
        // --------------------------------------------------
        // COMPLETE
        // --------------------------------------------------
        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

// ======================================================
// ALARM TYPE TEXT
// ======================================================
function getAlarmTypeText(value) {
    return value == "V" ? "Video Required" : "Notification";
}

// ======================================================
// YES / NO TEXT
// ======================================================
function getYesNoText(value) {
    return value == 1 ? "Yes" : "No";
}

// ======================================================
// EDIT ROW
// ======================================================
function Update(srno) {
    let table = $("#PanelConfigTable").DataTable();
    // Find record from original API data
    let item = tableData.find(function (x) {
        return String(x.srno) === String(srno);
    });
    if (!item) {
        alert("Record not found.");
        return;
    }
    editingSrNo = srno;
    // Find DataTable row
    let row = table.rows().indexes().filter(function (index) {
        let rowData = table.row(index).data();
        return rowData && String(tableData[index]?.srno) === String(srno);
    });
    // Safer method: search all DataTable rows
    let rowIndex = -1;
    table.rows().every(function () {
        let data = this.data();
        if (data) {
            let code = data[0];
            if (String(code) === String(item.alarmcode)) {
                rowIndex = this.index();
            }
        }
    });

    if (rowIndex === -1) {
        alert("Unable to find row.");
        return;
    }

    let rowNode = table.row(rowIndex).node();
    let cells = $(rowNode).find("td");

    // ==================================================
    // ALARM CODE
    // ==================================================
    $(cells[0]).html('<input type="text" ' + 'class="form-control form-control-sm editAlarmCode" ' + 'value="' + escapeHtml(item.alarmcode) + '">');

    // ==================================================
    // ALARM NAME
    // ==================================================
    $(cells[1]).html('<input type="text" ' + 'class="form-control form-control-sm editAlarmName" ' + 'value="' + escapeHtml(item.alarmname) + '">');

    // ==================================================
    // DESCRIPTION
    // ==================================================
    $(cells[2]).html('<input type="text" ' + 'class="form-control form-control-sm editAlarmDesc" ' + 'value="' + escapeHtml(item.alarmdesc) + '">');

    // ==================================================
    // CAMERA NUMBER
    // ==================================================
    $(cells[3]).html('<input type="text" ' + 'class="form-control form-control-sm editCameraNumber" ' + 'value="' + escapeHtml(item.camerano) + '">');

    // ==================================================
    // ALARM TYPE DROPDOWN
    // ==================================================
    $(cells[4]).html('<select class="form-select form-select-sm editAlarmType">' + '<option value="V" ' + (item.alarmtype == "Video Required" ? "selected" : "") + '>Video Required</option>' + '<option value="N" ' + (item.alarmtype == "Notification" ? "selected" : "") + '>Notification</option>' + '</select>');

    // ==================================================
    // IS CRITICAL DROPDOWN
    // ==================================================
    $(cells[5]).html('<select class="form-select form-select-sm editIsCritical">' + '<option value="1" ' + (item.iscritical == "Yes" ? "selected" : "") + '>Yes</option>' + '<option value="0" ' + (item.iscritical == "No" ? "selected" : "") + '>No</option>' + '</select>');

    // ==================================================
    // IS MOTION DROPDOWN
    // ==================================================
    $(cells[6]).html('<select class="form-select form-select-sm editIsMotion">' + '<option value="1" ' + (item.ismotion == "Yes" ? "selected" : "") + '>Yes</option>' + '<option value="0" ' + (item.ismotion == "No" ? "selected" : "") + '>No</option>' + '</select>');

    // ==================================================
    // SEND MAIL DROPDOWN
    // ==================================================
    $(cells[7]).html('<select class="form-select form-select-sm editSendMail">' + '<option value="1" ' + (item.sendmail == "Yes" ? "selected" : "") + '>Yes</option>' + '<option value="0" ' + (item.sendmail == "No" ? "selected" : "") + '>No</option>' + '</select>');

    // ==================================================
    // ACTION BUTTON
    // ==================================================
    $(cells[8]).html('<button type="button" ' + 'class="btn btn-sm btn-success me-1" ' + 'onclick="SaveRow(' + srno + ')">' + '<b>Update</b>' + '</button>');

}

// ======================================================
// SAVE EDITED ROW
// ======================================================
function SaveRow(srno) {
    let table = $("#PanelConfigTable").DataTable();
    let rowIndex = -1;
    table.rows().every(function () {
        let data = this.data();
        if (data && String(data[0]) === String(
            tableData.find(x =>
                String(x.srno) === String(srno)
            )?.alarmcode)) {
            rowIndex = this.index();
        }
    });
    if (rowIndex === -1) {
        alert("Row not found.");
        return;
    }
    let rowNode = table.row(rowIndex).node();
    // ==================================================
    // GET VALUES
    // ==================================================
    let alarmCode = $(rowNode).find(".editAlarmCode").val();
    let alarmName = $(rowNode).find(".editAlarmName").val();
    let alarmDesc = $(rowNode).find(".editAlarmDesc").val();
    let cameraNumber = $(rowNode).find(".editCameraNumber").val();
    let alarmType = $(rowNode).find(".editAlarmType").val();
    let isCritical = $(rowNode).find(".editIsCritical").val();
    let isMotion = $(rowNode).find(".editIsMotion").val();
    let sendMail = $(rowNode).find(".editSendMail").val();

    // ==================================================
    // VALIDATION
    // ==================================================
    if (alarmCode == "") {
        alert("Please enter Alarm Code.");
        return;
    }

    if (alarmName == "") {
        alert("Please enter Alarm Name.");
        return;
    }

    // ==================================================
    // AJAX UPDATE
    // ==================================================

    CheckAlarmCodeIsUniqueEdit(srno, $("#clientDropdown").val(), $("#panelModelDropdown option:selected").text(), $("#panelTypeDropdown").val(), alarmCode, $("#PanelIdDropdown").val());
    if (AlarmCodeCheck == 1) {
        alert("Alarm Code already exsists.");
    } else {
        $.ajax({
            url: "/PanelConfiguration/UpdateAlarmMasterDetailPanel",
            type: "POST",
            data: {
                RecordNo: srno,
                Alarm_Code: alarmCode,
                Alarm_Name: alarmName,
                Alarm_Desc: alarmDesc,
                Camera_Number: cameraNumber,
                Alarm_Type: alarmType,
                IsCritical: isCritical,
                IsMotion: isMotion,
                SendMail: sendMail
            }, success: function (res) {
                if (res.success) {
                    alert(res.message);
                    // Reload table
                    let clientCode = $("#clientDropdown").val();
                    let panelModel = $("#panelModelDropdown option:selected").text();
                    let panelType = $("#panelTypeDropdown").val();
                    let PanelID = $("#PanelIdDropdown").val();
                    LoadShowList(clientCode, panelModel, panelType, PanelID);
                    editingSrNo = null;
                } else {
                    alert(res.message);
                }
            }, error: function (xhr) {
                alert("Error updating record.");
            }
        });
    }
}

// ======================================================
// HTML ESCAPE
// ======================================================
function escapeHtml(value) {
    if (value == null) {
        return "";
    }
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// ======================================================
// EXCEL EXPORT
// ======================================================
$("#excelBtn").click(function () {
    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }
    const btn = $(this);
    const originalHtml = btn.html();
    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {
        if (value === null || value === undefined) {
            return "";
        }
        const str = String(value);
        const trimmed = str.trimStart();
        if (trimmed.startsWith("=") || trimmed.startsWith("+") || trimmed.startsWith("-") || trimmed.startsWith("@")) {
            return "'" + str;
        }
        return str;
    }
    // Show loading state
    btn.prop("disabled", true);
    btn.html(`<span class="spinner-border spinner-border-sm me-1"></span>Downloading...`);

    setTimeout(function () {
        const excelData = tableData.map(function (item) {
            return {
                "Alarm Code": sanitizeExcelValue(item.alarmcode),
                "Alarm Name": sanitizeExcelValue(item.alarmname),
                "Description": sanitizeExcelValue(item.alarmdesc),
                "Camera No": sanitizeExcelValue(item.camerano),
                "Alarm Type": sanitizeExcelValue(item.alarmtype == "V" ? "Video Required" : "Notification"),
                "Is Critical": sanitizeExcelValue(item.iscritical == 1 ? "Yes" : "No"),
                "Is Motion": sanitizeExcelValue(item.ismotion == 1 ? "Yes" : "No"),
                "Notify Email": sanitizeExcelValue(item.sendmail == 1 ? "Yes" : "No")
            };
        });
        const worksheet = XLSX.utils.json_to_sheet(excelData);
        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(function (cell) {
            if (cell.startsWith("!")) {
                return;
            }
            worksheet[cell].t = "s";
        });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Zone Configuration Data List");
        XLSX.writeFile(workbook, "PanelConfigurationData_" + new Date().toISOString().split("T")[0] + ".xlsx");
        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);
    }, 300);
});

// ======================================================
// SAVE AND UPDATE
// ======================================================
function AddEditPanelConfiguration() {

    var AlarmCode = $("#txtAlarmCode").val();

    if (AlarmCode == "") {
        alert("Please Enter Alarm Code.");
        $("#txtAlarmCode").focus();
        return;

    } else {

        CheckAlarmCodeIsUnique($("#clientDropdown").val(), $("#panelModelDropdown option:selected").text(), $("#panelTypeDropdown").val(), $("#txtAlarmCode").val(), $("#PanelIdDropdown").val());

        if (AlarmCodeCheck == 1) {
            alert("Alarm Code already exsists.");
            return;
        } else {
            CheckHeaderUnique($("#clientDropdown").val(), $("#panelModelDropdown option:selected").text(), $("#txtAlarmCode").val(), $("#PanelIdDropdown").val());
            var editUserCode = sessionStorage.getItem("EditUserCode");

            // If no edit code, Header = 0
            // If edit code exists, Header = 1
            var Header = HeaderCheck;

            $.ajax({
                url: "/PanelConfiguration/InsertAlarmMasterHeaderDetailPanel",
                type: "POST",
                cache: false,
                headers: {
                    "Cache-Control": "no-cache, no-store, must-revalidate",
                    "Pragma": "no-cache",
                    "Expires": "0"
                },
                data: {
                    ClientSite: $("#clientDropdown").val(),
                    PanelModel: $("#panelModelDropdown").val(),
                    PanelModelText:$("#panelModelDropdown option:selected").text(),
                    PanelType: $("#panelTypeDropdown").val(),
                    Alarm_Code: $("#txtAlarmCode").val(),
                    Alarm_Name: $("#txtAlarmName").val(),
                    Alarm_Desc: $("#txtDescription").val(),
                    Camera_Number: $("#txtCameraNo").val(),
                    Alarm_Type: $("#alarmTypeDropdown").val(),
                    IsCritical: $("#isCriticalDropdown").val(),
                    IsMotion: $("#isMotionDropdown").val(),
                    SendMail: $("#notifyEmailDropdown").val(),
                    editUserCode: editUserCode,
                    PanelID: $("#PanelIdDropdown").val()
                }, success: function (res) {
                    if (res.success) {
                        alert(res.message);
                        window.location.href = "/PanelConfiguration/PanelConfiguration?t=" + new Date().getTime();
                    }
                    else {
                        alert(res.message);
                    }
                }, error: function (xhr) {
                    console.log(xhr.responseText);
                    alert("Something went wrong.");
                    $("#txtAlarmCode").focus();
                }
            });
        }
    }
}

function CheckAlarmCodeIsUnique(ClientSite, PanelModelText, PanelType, Alarm_code, PanelID) {
    AlarmCodeCheck = 0;
    $.ajax({
        type: "POST",
        url: "/PanelConfiguration/CheckAlarmCodeIsUniquePanel",
        data: {
            ClientSite: ClientSite,
            PanelModelText: PanelModelText,
            PanelType: PanelType,
            Alarm_Code: Alarm_code,
            PanelID: PanelID
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (data) {
            if (data.success === false && data.isUnique === false) {
                AlarmCodeCheck = 1;
                return true;
            } else {
                AlarmCodeCheck = 0;
                return false;
            }
        },
        error: function (xhr, status, error) {
            AlarmCodeCheck = 0;
            return false;
        }
    });
    return AlarmCodeCheck;
}

function CheckAlarmCodeIsUniqueEdit(RecordNo, ClientSite, PanelModelText, PanelType, Alarm_code, PanelID) {
    var AlarmCodeCheck = 0;
    $.ajax({
        type: "POST",
        url: "/PanelConfiguration/CheckAlarmCodeIsUniqueEditPanel",
        data: {
            RecordNo: RecordNo,
            ClientSite: ClientSite,
            PanelModelText: PanelModelText,
            PanelType: PanelType,
            Alarm_Code: Alarm_code,
            PanelID: PanelID
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (data) {
            if (data.success === true) {
                if (data.value === "1") {
                    // Alarm Code already exists
                    AlarmCodeCheck = 1;
                } else {
                    // Alarm Code is unique
                    AlarmCodeCheck = 0;
                }
            } else {
                AlarmCodeCheck = 0;
            }
        },
        error: function (xhr, status, error) {
            AlarmCodeCheck = 0;
        }
    });
    return AlarmCodeCheck;
}

function CheckHeaderUnique(ClientSite, PanelModel, PanelType, PanelID) {
    var HeaderCheck = 0;
    $.ajax({
        type: "POST",
        url: "/PanelConfiguration/CheckHeaderUniquePanel",
        data: {
            ClientSite: ClientSite,
            PanelModel: PanelModel,
            PanelType: PanelType,
            PanelID: PanelID
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (data) {
            if (data.success === true) {
                if (data.value === "1") {
                    // Header already exists
                    HeaderCheck = 1;
                } else {
                    // Header is unique
                    HeaderCheck = 0;
                }
            } else {
                HeaderCheck = 0;
            }
        },
        error: function (xhr, status, error) {
            HeaderCheck = 0;
        }
    });
    return HeaderCheck;
}