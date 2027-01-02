window.PPAT ??= {};

window.PPAT.ApiRequest = {
  updateDlpNotification(executionContext) {
    const formContext = executionContext.getFormContext(),
      noAuth = 422590001,
      notificationId = "ppat_apirequest_no_auth_dlp",
      requestAuth = formContext.getAttribute("ppat_auth");

    if (!requestAuth) {
      throw new Error("The API Request form must include the Auth column.");
    }

    if (requestAuth.getValue() === noAuth) {
      const displayed = formContext.ui.setFormNotification(
        "No Auth uses the HTTP connector. Its use with Dataverse and the selected endpoint is subject to your organization's data policies (DLP). This form does not validate DLP compliance.",
        "INFO",
        notificationId
      );

      if (!displayed) {
        throw new Error("Unable to display the API Request DLP information.");
      }
    } else {
      formContext.ui.clearFormNotification(notificationId);
    }
  }
};
