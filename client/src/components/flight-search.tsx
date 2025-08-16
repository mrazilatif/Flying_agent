import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Search, PlaneTakeoff, PlaneLanding, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const searchSchema = z.object({
  tripType: z.enum(["roundtrip", "oneway"]),
  departure: z.string().min(1, "Please select departure city"),
  destination: z.string().min(1, "Please select destination"),
  departureDate: z.string().min(1, "Please select departure date"),
  passengers: z.string().default("1"),
});

type SearchFormData = z.infer<typeof searchSchema>;

interface FlightSearchProps {
  onSearch: (searchData: SearchFormData) => void;
  isLoading: boolean;
}

export default function FlightSearch({ onSearch, isLoading }: FlightSearchProps) {
  const form = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      tripType: "roundtrip",
      departure: "",
      destination: "",
      departureDate: "",
      passengers: "1",
    },
  });

  const cities = [
    { value: "NYC", label: "New York (NYC)" },
    { value: "LAX", label: "Los Angeles (LAX)" },
    { value: "CHI", label: "Chicago (CHI)" },
    { value: "MIA", label: "Miami (MIA)" },
    { value: "LON", label: "London (LON)" },
    { value: "PAR", label: "Paris (PAR)" },
    { value: "TOK", label: "Tokyo (TOK)" },
    { value: "SYD", label: "Sydney (SYD)" },
  ];

  const passengers = [
    { value: "1", label: "1 Passenger" },
    { value: "2", label: "2 Passengers" },
    { value: "3", label: "3 Passengers" },
    { value: "4", label: "4+ Passengers" },
  ];

  const onSubmit = (data: SearchFormData) => {
    onSearch(data);
  };

  // Set default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-airline-blue to-airline-light rounded-2xl text-white p-8">
        <div className="max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Find Your Perfect Flight</h2>
          <p className="text-lg opacity-90">Search and book flights to destinations worldwide with our easy-to-use booking system.</p>
        </div>
      </div>

      {/* Flight Search Form */}
      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Trip Type */}
              <FormField
                control={form.control}
                name="tripType"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex items-center space-x-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="roundtrip" id="roundtrip" />
                          <Label htmlFor="roundtrip" className="text-sm font-medium">Round Trip</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="oneway" id="oneway" />
                          <Label htmlFor="oneway" className="text-sm font-medium">One Way</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* Search Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField
                  control={form.control}
                  name="departure"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <PlaneTakeoff className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className="pl-10">
                              <SelectValue placeholder="Select departure city" />
                            </SelectTrigger>
                            <SelectContent>
                              {cities.map((city) => (
                                <SelectItem key={city.value} value={city.value}>
                                  {city.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>To</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <PlaneLanding className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className="pl-10">
                              <SelectValue placeholder="Select destination" />
                            </SelectTrigger>
                            <SelectContent>
                              {cities.map((city) => (
                                <SelectItem key={city.value} value={city.value}>
                                  {city.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="departureDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Departure</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Input
                            type="date"
                            className="pl-10"
                            min={defaultDate}
                            {...field}
                          />
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="passengers"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Passengers</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger className="pl-10">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {passengers.map((passenger) => (
                                <SelectItem key={passenger.value} value={passenger.value}>
                                  {passenger.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full md:w-auto bg-airline-blue hover:bg-airline-light text-white px-8 py-3"
                disabled={isLoading}
              >
                <Search className="mr-2 h-4 w-4" />
                {isLoading ? "Searching..." : "Search Flights"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
