
// Load Table
$("#loginForm").on("submit", function (e) {
    e.preventDefault();    $.ajax({
        url: '/Account/Login?t=' + new Date().getTime(),
        type: 'POST',
        cache: false,
        data: {
            EMail: $("#EMail").val(),
            Password: $("#Password").val()
        },
        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },

        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
        },

        success: function (response) {
            if (!response.success) {
                alert(response.message);
                return;
            }

            // Store values separately for this browser tab
            sessionStorage.setItem("TabToken", response.tabToken);

            sessionStorage.setItem("GlobalLogin", response.Code);
            sessionStorage.setItem("GlobalUserType", response.UserType);
            sessionStorage.setItem("GlobalRoleCode", response.Role_Code);

            // Redirect to role-specific page
            window.location.href = response.redirectUrl;

        },

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
});

