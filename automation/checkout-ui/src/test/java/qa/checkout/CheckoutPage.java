package qa.checkout;

import java.time.Duration;
import java.util.Objects;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

final class CheckoutPage {
    private final WebDriver driver;
    private final WebDriverWait wait;
    private static final By MESSAGE = By.id("message");

    CheckoutPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(5));
    }

    CheckoutPage open() {
        var page = Objects.requireNonNull(getClass().getResource("/checkout.html"));
        driver.get(page.toExternalForm());
        wait.until(ExpectedConditions.elementToBeClickable(By.id("apply")));
        return this;
    }

    CheckoutPage basket(String amount) {
        replace("subtotal", amount);
        return this;
    }

    CheckoutPage coupon(String code) {
        replace("coupon", code);
        return this;
    }

    private void replace(String id, String value) {
        WebElement input = driver.findElement(By.id(id));
        input.clear();
        if (!value.isEmpty()) input.sendKeys(value);
    }

    CheckoutPage apply() {
        driver.findElement(By.id("apply")).click();
        wait.until(ExpectedConditions.visibilityOfElementLocated(MESSAGE));
        return this;
    }

    String message() { return driver.findElement(MESSAGE).getText(); }
    String total() { return driver.findElement(By.id("total")).getText(); }
    String discount() { return driver.findElement(By.id("discount")).getText(); }
}
