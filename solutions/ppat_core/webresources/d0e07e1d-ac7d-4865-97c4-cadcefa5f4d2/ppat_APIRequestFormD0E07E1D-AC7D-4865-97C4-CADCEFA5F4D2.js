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
        "DLP review required: No Auth uses the HTTP connector. Ensure applicable data policies permit HTTP together with Dataverse, and have an administrator verify that this endpoint is approved. This form does not validate DLP compliance.",
        "WARNING",
        notificationId
      );

      if (!displayed) {
        throw new Error("Unable to display the API Request DLP warning.");
      }
    } else {
      formContext.ui.clearFormNotification(notificationId);
    }
  }
};
