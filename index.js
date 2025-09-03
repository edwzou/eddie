import jsonfile from 'jsonfile';
import moment from 'moment';
import simpleGit from 'simple-git';
import random from 'random';

const path = "./data.json";
  
const makeCommits = (n) => {
    if(n===0) return simpleGit().push();
    const x = random.int(0, 54);
    const y = random.int(0, 6);
    const date = moment().subtract(1, "y").add(1, "d").add(x, "w").add(y, "d").format();

    // // Generate random date between August 2nd and September 4th of current year
    // const currentYear = moment().year();
    // const startDate = moment(`${currentYear}-08-02`);
    // const endDate = moment(`${currentYear}-09-03`);
    
    // // Generate random days between the two dates
    // const daysDiff = endDate.diff(startDate, 'days');
    // const randomDays = random.int(0, daysDiff);
    // const date = startDate.add(randomDays, 'd').format();

    const data = {
        date: date,
    };
    console.log(date);
    jsonfile.writeFile(path, data, () => {
        simpleGit().add([path]).commit(date, { "--date": date },makeCommits.bind(this,--n));
    });
};

makeCommits(100);