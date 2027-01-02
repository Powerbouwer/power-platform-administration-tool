window.PPAT ??= {};

window.PPAT.ApiRequest = {
  updateDlpNotification(executionContext) {
    const formContext = executionContext.getFormContext(),
      authentication = formContext.getAttribute("ppat_auth"),
      notificationId = "ppat_apirequest_no_auth_dlp",
      noAuth = 422590001;

    if (!authentication) {
      throw new Error("The API Request form must include the Auth column.");
    }

    if (authentication.getValue() === noAuth) {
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
