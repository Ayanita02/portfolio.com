package qa.checkout;

import static org.testng.Assert.assertEquals;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.testng.ITestResult;
import org.testng.annotations.*;

public class CouponTest {
    private ChromeDriver driver;
    private CheckoutPage page;

    @BeforeClass
    public void startChrome() {
        ChromeOptions options = new ChromeOptions();
        if (!Boolean.getBoolean("headed")) options.addArguments("--headless=new");
        options.addArguments("--window-size=1280,900");
        String binary = System.getProperty("chrome.binary");
        if (binary != null) options.setBinary(binary);
        driver = new ChromeDriver(options);
    }

    @BeforeMethod
    public void newBasket() {
        page = new CheckoutPage(driver).open();
    }

    @DataProvider
    public Object[][] couponCases() {
        // Expected values are independent examples from the discount rule.
        return new Object[][] {
            {"999",  "SAVE10", "Minimum basket is ₹1,000", "₹0.00",   "₹999.00"},
            {"1000", "SAVE10", "Coupon applied",           "₹100.00", "₹900.00"},
            {"1001", "SAVE10", "Coupon applied",           "₹100.10", "₹900.90"},
            {"1000.05", "SAVE10", "Coupon applied",        "₹100.01", "₹900.04"},
            {"1000", " save10 ", "Coupon applied",         "₹100.00", "₹900.00"},
            {"1000", "SAVE50", "Invalid coupon",           "₹0.00",   "₹1000.00"},
            {"1000", "", "Enter a coupon code",            "₹0.00",   "₹1000.00"}
        };
    }

    @Test(dataProvider = "couponCases")
    public void verifiesPriceAndFeedback(String amount, String code, String message,
                                         String discount, String total) {
        page.basket(amount).coupon(code).apply();
        assertEquals(page.message(), message, "Coupon feedback");
        assertEquals(page.discount(), discount, "Discount");
        assertEquals(page.total(), total, "Payable total");
    }

    @Test
    public void applyingTwiceDoesNotStackDiscounts() {
        page.basket("1000").coupon("SAVE10").apply().apply();
        assertEquals(page.total(), "₹900.00");
    }

    @Test
    public void editingBasketRemovesOldDiscount() {
        page.basket("1000").coupon("SAVE10").apply();
        assertEquals(page.total(), "₹900.00");
        page.basket("999");
        assertEquals(page.discount(), "₹0.00");
        assertEquals(page.total(), "₹999.00");
        page.apply();
        assertEquals(page.message(), "Minimum basket is ₹1,000");
    }

    @AfterMethod(alwaysRun = true)
    public void captureFailure(ITestResult result) throws IOException {
        if (driver != null && result.getStatus() == ITestResult.FAILURE) {
            Path dir = Files.createDirectories(Path.of("target", "screenshots"));
            Files.write(dir.resolve(result.getName() + "-" + result.getStartMillis() + ".png"),
                        driver.getScreenshotAs(OutputType.BYTES));
        }
    }

    @AfterClass(alwaysRun = true)
    public void quitChrome() {
        if (driver != null) driver.quit();
    }
}
