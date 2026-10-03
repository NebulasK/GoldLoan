$(document).ready(function () {
    var mode = sessionStorage.getItem("Mode");
    var roleCode = sessionStorage.getItem("RoleCodes");
    // =====================================================
    // LOAD ROLE MENU FIRST
    // =====================================================

    LoadRoleMenu(function () {
        // =================================================
        // AFTER MENU CHECKBOXES ARE CREATED
        // LOAD ROLE FOR EDIT
        // =================================================
        if (mode === "Edit" && roleCode) {
            LoadRole(roleCode);
        }
    });

    // =====================================================
    // CANCEL
    // =====================================================
    $("#cancleBtn").click(function (e) {
        e.preventDefault();
        window.location.href = "/RoleList/RoleList?t=" + new Date().getTime();
    });

    // =====================================================
    // SAVE / UPDATE
    // =====================================================
    $("#saveBtn").click(function () {
        var mode = sessionStorage.getItem("Mode");
        if (mode === "Edit") {
            UpdateRole();
        }
        else {
            SaveRole();
        }
    });
});

/* =========================================================
   LOAD ROLE MENU
   ========================================================= */
function LoadRoleMenu(callback) {
    $.ajax({
        url: "/RoleList/GetRoleMenu",
        type: "GET",
        dataType: "json",
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        success: function (response) {
            var container = $("#roleMenuContainer");
            container.empty();

            // =================================================
            // NO MENU
            // =================================================
            if (!response || response.length === 0) {
                container.html(`
                    <div class="role-error">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        No menu available.
                    </div>
                `);
                if (typeof callback === "function") {
                    callback();
                }
                return;
            }

            // =================================================
            // CREATE GROUP CARDS
            // =================================================
            $.each(response, function (g, group) {
                var card = `
                    <div class="role-card">
                        <div class="role-card-header">
                            <i class="bi bi-grid-fill me-2"></i>
                            ${escapeHtml(group.groupName)}
                        </div>
                        <div class="role-card-body">`;

                // =================================================
                // CREATE MENU CHECKBOXES
                // =================================================
                if (group.menus && group.menus.length > 0) {
                    $.each(group.menus, function (m, menu) {
                        var checkboxId = "menu_" + g + "_" + m + "_" + menu.menuCode;
                        card += `
                                <div class="form-check role-checkbox">
                                    <input class="form-check-input role-menu-checkbox" type="checkbox" value="${menu.menuCode}" id="${checkboxId}">
                                        <label class="form-check-label" for="${checkboxId}">
                                              ${escapeHtml(menu.menuName)}
                                    </label>
                                </div>`;
                    });
                }
                else {
                    card += `
                        <div class="text-muted">
                            No menu available.
                        </div>`;
                }

                card += `
                        </div>
                    </div>`;
                container.append(card);
            });

            // =================================================
            // MENU CREATED SUCCESSFULLY
            // NOW LOAD EDIT ROLE
            // =================================================

            if (typeof callback === "function") {
                callback();
            }
        },
        error: function (xhr, status, error) {

            $("#roleMenuContainer").html(`
                <div class="role-error">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    Failed to load role menu.
                </div>
                `);
        }
    });
}

/* =========================================================
   HTML ENCODE
   ========================================================= */
function escapeHtml(value) {
    if (value === null || value === undefined) {
        return "";
    }
    return $("<div>").text(value).html();
}

/* =========================================================
   LOAD ROLE FOR EDIT
   ========================================================= */
function LoadRole(code) {
    if (!code) {
        return;
    }

    $.ajax({
        url: "/RoleList/GetRoleList",
        type: "GET",
        dataType: "json",
        cache: false,
        success: function (res) {
            if (!res || !Array.isArray(res)) {
                return;
            }

            // =================================================
            // FIND ROLE
            // =================================================
            var role = res.find(function (x) {
                return String(x.code) === String(code);
            });

            if (!role) {
                return;
            }

            // =================================================
            // SET ROLE NAME
            // =================================================
            $("#txtRoleName").val(role.rolename);

            // =================================================
            // UNCHECK ALL MENU CHECKBOXES
            // =================================================
            $(".role-menu-checkbox").prop("checked", false);

            // =================================================
            // CHECK ASSIGNED MENUS
            // =================================================
            if (!role.menustring || role.menustring.trim() === "") {
                return;
            }

            var menus = role.menustring.split(",");

            $.each(menus, function (index, menuCode) {
                menuCode = String(menuCode).trim();
                if (menuCode === "") {
                    return;
                }

                // =================================================
                // FIND CHECKBOX
                // =================================================
                var checkbox = $('.role-menu-checkbox[value="' + menuCode + '"]');
                if (checkbox.length > 0) {
                    checkbox.prop("checked", true);
                }
            }
            );
        },
        error: function (xhr, status, error) {
            alert("Failed to load role details.");
        }
    });
}

/* =========================================================
   SAVE ROLE
   ========================================================= */
function SaveRole() {
    var roleName = $("#txtRoleName").val().trim();

    // =====================================================
    // ROLE NAME
    // =====================================================
    if (roleName === "") {
        alert("Please enter Role Name.");
        $("#txtRoleName").focus();
        return;
    }

    // =====================================================
    // SELECTED MENUS
    // =====================================================
    var selectedMenus = [];
    $(".role-menu-checkbox:checked").each(function () {
        selectedMenus.push($(this).val());
    });

    // =====================================================
    // MENU VALIDATION
    // =====================================================
    if (selectedMenus.length === 0) {
        alert("Please select at least one menu.");
        return;
    }

    // =====================================================
    // SAVE
    // =====================================================
    $.ajax({
        url: "/RoleList/SaveRole",
        type: "POST",
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            roleName: roleName,
            menuString: selectedMenus.join(",")
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);
                window.location.href = "/RoleList/RoleList?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function (xhr) {
            alert("Something went wrong.");
        }
    });
}

/* =========================================================
   UPDATE ROLE
   ========================================================= */
function UpdateRole() {
    var roleName = $("#txtRoleName").val().trim();

    // =====================================================
    // ROLE NAME
    // =====================================================
    if (roleName === "") {
        alert("Please enter Role Name.");
        $("#txtRoleName").focus();
        return;
    }

    // =====================================================
    // SELECTED MENUS
    // =====================================================
    var selectedMenus = [];
    $(".role-menu-checkbox:checked").each(function () {
        selectedMenus.push($(this).val());
    });

    // =====================================================
    // MENU VALIDATION
    // =====================================================
    if (selectedMenus.length === 0) {
        alert("Please select at least one menu.");
        return;
    }

    // =====================================================
    // ROLE CODE
    // =====================================================
    var roleCode = sessionStorage.getItem("RoleCodes");
    if (!roleCode) {
        alert("Role code not found.");
        return;
    }

    // =====================================================
    // UPDATE
    // =====================================================
    $.ajax({
        url: "/RoleList/UpdateRole",
        type: "POST",
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            roleName: roleName,
            menuString: selectedMenus.join(","),
            code: roleCode
        },
        success: function (res) {
            if (res.success) {
                alert(res.message);

                // =================================================
                // CLEAR EDIT MODE
                // =================================================
                sessionStorage.removeItem("Mode");
                sessionStorage.removeItem("RoleCodes");
                window.location.href = "/RoleList/RoleList?t=" + new Date().getTime();
            }
            else {
                alert(res.message);
            }
        },
        error: function (xhr) {
            alert("Something went wrong.");
        }
    });
}