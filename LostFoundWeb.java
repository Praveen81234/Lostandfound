import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;
import com.sun.net.httpserver.*;
import com.google.gson.*;

class Item {
    private int id;
    private String description;
    private String status;
    private String reporter;

    public Item(int id, String description, String status, String reporter) {
        this.id = id;
        this.description = description;
        this.status = status;
        this.reporter = reporter;
    }

    public int getId() { return id; }
    public String getDescription() { return description; }
    public String getStatus() { return status; }
    public String getReporter() { return reporter; }
    public void setStatus(String status) { this.status = status; }
}

public class LostFoundWeb {
    private static List<Item> items = new ArrayList<>();
    private static int nextId = 1;
    private static Gson gson = new Gson();

    public static void main(String[] args) throws IOException {
        // Add sample data
        items.add(new Item(nextId++, "Blue backpack with laptop", "Lost", "John Doe"));
        items.add(new Item(nextId++, "iPhone 13 Pro in black case", "Found", "Jane Smith"));
        items.add(new Item(nextId++, "Red water bottle", "Closed", "Mike Johnson"));

        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);
        
        // API endpoints
        server.createContext("/api/items", new ItemsHandler());
        server.createContext("/api/search", new SearchHandler());
        server.createContext("/api/close", new CloseHandler());
        
        // Static file serving
        server.createContext("/", new StaticFileHandler());
        
        server.setExecutor(Executors.newFixedThreadPool(10));
        server.start();
        
        System.out.println("Server started at http://localhost:8080");
        System.out.println("Open your browser and navigate to http://localhost:8080");
    }

    static class ItemsHandler implements HttpHandler {
        public void handle(HttpExchange exchange) throws IOException {
            String method = exchange.getRequestMethod();
            
            if ("GET".equals(method)) {
                // Get all items
                String response = gson.toJson(items);
                sendResponse(exchange, 200, response);
            } else if ("POST".equals(method)) {
                // Add new item
                String body = readRequestBody(exchange);
                Item item = gson.fromJson(body, Item.class);
                Item newItem = new Item(nextId++, item.getDescription(), item.getStatus(), item.getReporter());
                items.add(newItem);
                sendResponse(exchange, 201, gson.toJson(newItem));
            }
        }
    }

    static class SearchHandler implements HttpHandler {
        public void handle(HttpExchange exchange) throws IOException {
            String query = exchange.getRequestURI().getQuery();
            String keyword = "";
            
            if (query != null && query.startsWith("q=")) {
                keyword = URLDecoder.decode(query.substring(2), "UTF-8").toLowerCase();
            }
            
            List<Item> results = new ArrayList<>();
            for (Item item : items) {
                if (item.getDescription().toLowerCase().contains(keyword)) {
                    results.add(item);
                }
            }
            
            sendResponse(exchange, 200, gson.toJson(results));
        }
    }

    static class CloseHandler implements HttpHandler {
        public void handle(HttpExchange exchange) throws IOException {
            if ("POST".equals(exchange.getRequestMethod())) {
                String body = readRequestBody(exchange);
                JsonObject json = JsonParser.parseString(body).getAsJsonObject();
                int id = json.get("id").getAsInt();
                
                for (Item item : items) {
                    if (item.getId() == id) {
                        item.setStatus("Closed");
                        sendResponse(exchange, 200, gson.toJson(item));
                        return;
                    }
                }
                sendResponse(exchange, 404, "{\"error\":\"Item not found\"}");
            }
        }
    }

    static class StaticFileHandler implements HttpHandler {
        public void handle(HttpExchange exchange) throws IOException {
            String path = exchange.getRequestURI().getPath();
            if ("/".equals(path)) path = "/index.html";
            
            File file = new File("." + path);
            if (file.exists() && file.isFile()) {
                String contentType = getContentType(path);
                exchange.getResponseHeaders().set("Content-Type", contentType);
                
                byte[] fileBytes = Files.readAllBytes(file.toPath());
                exchange.sendResponseHeaders(200, fileBytes.length);
                exchange.getResponseBody().write(fileBytes);
            } else {
                sendResponse(exchange, 404, "File not found");
            }
            exchange.getResponseBody().close();
        }
    }

    private static String getContentType(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".js")) return "application/javascript";
        return "text/plain";
    }

    private static void sendResponse(HttpExchange exchange, int code, String response) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.sendResponseHeaders(code, response.getBytes().length);
        exchange.getResponseBody().write(response.getBytes());
        exchange.getResponseBody().close();
    }

    private static String readRequestBody(HttpExchange exchange) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(exchange.getRequestBody()));
        StringBuilder body = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            body.append(line);
        }
        return body.toString();
    }
}